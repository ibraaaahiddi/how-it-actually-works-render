/**
 * Captures key still frames of the train-wheels look lab with headless
 * Chromium (puppeteer), driving `window.__film.setTime(t)` per frame — running
 * in GitHub Actions so nothing renders on the user's PC.
 *
 *   node scripts/capture-train.mjs --look=cinema --out=out/frames --times=1.5,6,9,12
 *
 * Serves the page via a local HTTP server (ES modules work more reliably over
 * HTTP than file://), then drives `__film.setTime(t)` + `toDataURL` per frame.
 * Uses SwiftShader software WebGL since GH runners have no GPU.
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
const timesArg = arg("times", "1.5,6,9,12");
const times = timesArg.split(",").map(Number).filter((t) => !isNaN(t));

const htmlPath = path.resolve(`train/index.html?look=${look}&capture=1`);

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

const url = `http://127.0.0.1:8765/${path.basename(htmlPath.split("?")[0])}?look=${look}&capture=1`;

await new Promise((resolve) => setTimeout(resolve, 1500)); // let the server start

const browser = await puppeteer.launch({
  headless: "new",
  protocolTimeout: 120_000, // give SwiftShader time to init
  args: [
    "--no-sandbox",
    "--disable-setuid-sandbox",
    "--disable-dev-shm-usage",
    "--use-gl=swiftshader",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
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

console.log(`opening ${url} (look=${look})…`);
await page.goto(url, { waitUntil: "domcontentloaded" });

try {
  await page.waitForFunction(() => window.__film !== undefined, {
    timeout: 120_000,
  });
} catch (e) {
  console.error("__film never exposed. State:", await page.evaluate(() => ({
    hasFilm: typeof window.__film !== "undefined",
    readyState: document.readyState,
  })));
  throw e;
}

console.log("film ready");
await page.evaluate(() => window.__film.setTime(0));

for (const t of times) {
  const dataUrl = await page.evaluate(
    (value) => {
      window.__film.setTime(value);
      return document.querySelector("#film").toDataURL("image/jpeg", 0.93);
    },
    t,
  );
  const buffer = Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");
  const label = t.toFixed(2).replace(".", "-");
  await writeFile(path.join(out, `look-${look}_t${label}.jpg`), buffer);
  console.log(`captured t=${t} → look-${look}_t${label}.jpg`);
}

await browser.close();
server.kill();
console.log(`done ${times.length} frames → ${out}`);
