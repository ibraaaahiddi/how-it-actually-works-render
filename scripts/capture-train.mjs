/**
 * Captures numbered JPEG JPEG frames of the train-wheels look lab with headless
 * Chromium (puppeteer), driving `window.__film.setTime(t)` per frame — the same
 * deterministic capture used locally, but running in GitHub Actions so nothing
 * renders on the user's PC.
 *
 *   node scripts/capture-train.mjs --look=cinema --out=out/frames --fps=30 --duration=12
 *
 * Serves the page via a local HTTP server (ES modules work more reliably over
 * HTTP than file://), then drives `__film.setTime(t)` + `toDataURL` per frame.
 */
import puppeteer from "puppeteer";
import { writeFile, mkdir } from "node:fs/promises";
import { spawn } from "node:child_process";
import path from "node:path";

const arg = (name, fallback) => {
  const hit = process.argv.find((item) => item.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};

const look = arg("look", "cinema");
const out = arg("out", "out/frames");
const fps = Number(arg("fps", "30"));
const duration = Number(arg("duration", "12"));

const htmlPath = path.resolve(`train/index.html?look=${look}&capture=1`);
const first = Math.round(0 * fps);
const last = Math.round(duration * fps);

await mkdir(out, { recursive: true });

// Start a local HTTP server so ES modules load reliably (vs file://)
const server = spawn("python3", ["-m", "http.server", "8765"], {
  cwd: path.dirname(htmlPath.split("?")[0]),
  stdio: ["ignore", "pipe", "pipe"],
});
let serverReady = false;
server.stdout.on("data", () => {
  serverReady = true;
});
server.stderr.on("data", (d) => {
  if (!serverReady) process.stderr.write(d);
});

const url = `http://127.0.0.1:8765/${path.basename(htmlPath.split("?")[0])}?look=${look}&capture=1`;

await new Promise((resolve) => setTimeout(resolve, 1500)); // let the server start

const browser = await puppeteer.launch({
  headless: "new",
  args: [
    "--no-sandbox",
    "--disable-setuid-sandbox",
    "--disable-dev-shm-usage",
    // Software WebGL via SwiftShader on headless runners (no GPU)
    "--use-gl=swiftshader",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
    "--disable-software-rasterizer",
  ],
});

const page = await browser.newPage();
await page.setViewport({ width: 720, height: 1280, deviceScaleFactor: 1 });

// Log any page errors so we can diagnose failures
page.on("pageerror", (e) => console.error("pageerror:", e.message));
page.on("console", (msg) => {
  const t = msg.type();
  if (t === "error" || t === "warning") {
    console.error(`page-console[${t}]:`, msg.text());
  }
});

console.log(`opening ${url} (look=${look})…`);
await page.goto(url, { waitUntil: "domcontentloaded" });

// Wait for __film to be exposed (with a generous timeout for three.js init)
try {
  await page.waitForFunction(() => window.__film !== undefined, {
    timeout: 120_000,
  });
} catch (e) {
  console.error("__film never exposed. Page state:", await page.evaluate(() => ({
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
  if (done % 16 === 0 || done === last - first) {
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
