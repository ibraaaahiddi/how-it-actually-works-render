/**
 * Captures all frames of the train-wheel episode with headless Chromium,
 * driving `window.__film.setTime(t)` per frame — running in GitHub Actions so
 * nothing renders on the user's PC.
 *
 *   node scripts/capture-episode.mjs --out=out/frames --fps=30 --duration=40
 *
 * Serves the page via a local HTTP server, then drives `__film.setTime(t)` +
 * `toDataURL` per frame. Uses auto WebGL detection (GPU runner) or
 * SwiftShader (CPU runner).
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

const htmlPath = path.resolve(`train-episode.html?script=/scripts/why-trains-stay-on-track.json&capture=1`);
const first = Math.round(0 * fps);
const last = Math.round(duration * fps);

await mkdir(out, { recursive: true });

// Start a local HTTP server
const server = spawn("python3", ["-m", "http.server", "8765"], {
  cwd: path.dirname(htmlPath.split("?")[0]),
  stdio: ["ignore", "pipe", "pipe"],
});
let serverReady = false;
server.stdout.on("data", () => {
  serverReady = true;
});

const url = `http://127.0.0.1:8765/${path.basename(htmlPath.split("?")[0])}?script=/scripts/why-trains-stay-on-track.json&capture=1`;

await new Promise((resolve) => setTimeout(resolve, 1500));

const browser = await puppeteer.launch({
  headless: "new",
  protocolTimeout: 120_000,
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
  if (t === "error" || t === "warning") {
    console.error(`page-console[${t}]:`, msg.text());
  }
});

console.log(`opening ${url}…`);
await page.goto(url, { waitUntil: "domcontentloaded" });

try {
  await page.waitForFunction(() => window.__filmReady !== undefined, {
    timeout: 120_000,
  });
} catch (e) {
  console.error("__filmReady never exposed. State:", await page.evaluate(() => ({
    hasFilm: typeof window.__film !== "undefined",
    readyState: document.readyState,
  })));
  throw e;
}

console.log("film ready");
await page.evaluate(() => window.__film.setTime(0));

let done = 0;
const started = Date.now();

for (let i = first; i < last; i++) {
  const time = Math.min(duration - 0.001, (i + 0.5) / fps);
  const dataUrl = await page.evaluate((value) => {
    window.__film.setTime(value);
    return document.querySelector("#film").toDataURL("image/jpeg", 0.93);
  }, time);
  const buffer = Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");
  await writeFile(path.join(out, `frame_${String(i).padStart(5, "0")}.jpg`), buffer);

  done++;
  if (done % 30 === 0 || done === last - first) {
    const perFrame = (Date.now() - started) / done;
    console.log(
      `frame ${i} of ${last - 1} · ${Math.round(perFrame)}ms/frame · eta ${Math.round(
        ((last - first - done) * perFrame) / 1000,
      )}s`,
    );
  }
}

await browser.close();
server.kill();
console.log(`done ${done} frames → ${out}`);
