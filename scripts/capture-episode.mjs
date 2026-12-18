/**
 * Captures the train episode with headless Chromium, driving
 * `window.__film.setTime(t)` — runs in GitHub Actions so nothing renders on
 * the user's PC.
 *
 * Frame range:
 *   node scripts/capture-episode.mjs --out=out/frames --fps=30 --from=0 --to=240
 * Stills:
 *   node scripts/capture-episode.mjs --out=out/stills --times=0.4,2,7,12.5,17
 *
 * Serves the page from the repo root via a local HTTP server, then drives
 * `__film.setTime(t)` + `toDataURL` on the #film canvas per frame.
 */
import puppeteer from "puppeteer";
import { writeFile, mkdir } from "node:fs/promises";
import { spawn } from "node:child_process";
import path from "node:path";

const arg = (name, fallback) => {
  const hit = process.argv.find((item) => item.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};

const out = arg("out", "out/frames");
const fps = Number(arg("fps", "30"));
const duration = Number(arg("duration", "40"));
const timesArg = arg("times", "");
const quality = Number(arg("quality", "0.95"));
const pageName = arg("page", "train-episode.html");
const scriptUrl = arg("script", "/scripts/why-trains-stay-on-track.json");

const times = timesArg
  ? timesArg
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n))
  : [];
const stillsMode = times.length > 0;

const from = Number(arg("from", "0"));
const to = Number(arg("to", String(Math.round(duration * fps))));

const root = process.cwd();
await mkdir(out, { recursive: true });

// Local HTTP server for ES modules + script JSON + fonts
const port = 8765;
const server = spawn("python3", ["-m", "http.server", String(port)], {
  cwd: root,
  stdio: ["ignore", "pipe", "pipe"],
});
server.stderr.on("data", (d) => {
  const s = String(d);
  if (s.trim()) console.error("server:", s.trim());
});

const url = `http://127.0.0.1:${port}/${pageName}?script=${encodeURIComponent(scriptUrl)}&capture=1`;
await new Promise((resolve) => setTimeout(resolve, 1500));

const browser = await puppeteer.launch({
  headless: "new",
  protocolTimeout: 180_000,
  args: [
    "--no-sandbox",
    "--disable-setuid-sandbox",
    "--disable-dev-shm-usage",
    "--ignore-gpu-blocklist",
    "--disable-software-rasterizer",
  ],
});

const page = await browser.newPage();
await page.setViewport({ width: 720, height: 1280, deviceScaleFactor: 1 });

page.on("pageerror", (e) => console.error("pageerror:", e.message));
page.on("console", (msg) => {
  const t = msg.type();
  if (t === "error" || t === "warning") console.error(`page-console[${t}]:`, msg.text());
});

console.log(`opening ${url}…`);
await page.goto(url, { waitUntil: "domcontentloaded" });

try {
  await page.waitForFunction(() => window.__filmReady !== undefined, { timeout: 180_000 });
} catch (e) {
  console.error(
    "__filmReady never exposed. State:",
    await page.evaluate(() => ({
      hasFilm: typeof window.__film !== "undefined",
      readyState: document.readyState,
    })),
  );
  throw e;
}

console.log("film ready");
await page.evaluate(() => window.__film.setTime(0));

async function captureAt(t) {
  const t0 = Date.now();
  const dataUrl = await page.evaluate(
    (value, q) => {
      window.__film.setTime(value);
      return document.querySelector("#film").toDataURL("image/jpeg", q);
    },
    t,
    quality,
  );
  const buffer = Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");
  return { buffer, ms: Date.now() - t0 };
}

if (stillsMode) {
  // warm-up one render so shaders compile before timing
  await captureAt(0);
  for (const t of times) {
    const { buffer, ms } = await captureAt(Math.min(duration - 0.001, Math.max(0, t)));
    const name = `still_${t.toFixed(2).padStart(5, "0")}.jpg`;
    await writeFile(path.join(out, name), buffer);
    console.log(`still t=${t.toFixed(2)}s → ${name} · ${buffer.length} bytes · ${ms}ms`);
  }
  console.log(`stills done (${times.length}) → ${out}`);
} else {
  let done = 0;
  const started = Date.now();
  for (let i = from; i < to; i++) {
    const time = Math.min(duration - 0.001, (i + 0.5) / fps);
    const { buffer } = await captureAt(time);
    await writeFile(path.join(out, `frame_${String(i).padStart(5, "0")}.jpg`), buffer);
    done++;
    if (done % 10 === 0 || i === to - 1) {
      const perFrame = (Date.now() - started) / done;
      console.log(
        `frame ${i} (${from}..${to - 1}) · ${Math.round(perFrame)}ms/frame · eta ${Math.round(
          ((to - from - done) * perFrame) / 1000,
        )}s`,
      );
    }
  }
  console.log(`done ${done} frames → ${out}`);
}

await browser.close();
server.kill();
