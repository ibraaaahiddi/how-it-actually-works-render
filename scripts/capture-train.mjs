/**
 * Captures numbered JPEG frames of the train-wheels look lab with headless
 * Chromium (puppeteer), driving `window.__film.setTime(t)` per frame — the same
 * deterministic capture used locally, but running in GitHub Actions so nothing
 * renders on the user's PC.
 *
 *   node scripts/capture-train.mjs --look=cinema --out=out/frames --fps=30 --duration=12
 *
 * Frames are deterministic by (look, t), so re-runs are safe.
 */
import puppeteer from "puppeteer";
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const arg = (name, fallback) => {
  const hit = process.argv.find((item) => item.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};

const look = arg("look", "cinema");
const out = arg("out", "out/frames");
const fps = Number(arg("fps", "30"));
const duration = Number(arg("duration", "12"));

const html = path.resolve(`train/index.html?look=${look}&capture=1`);
const first = Math.round(0 * fps);
const last = Math.round(duration * fps);

await mkdir(out, { recursive: true });

const browser = await puppeteer.launch({
  headless: "new",
  args: [
    "--no-sandbox",
    "--disable-setuid-sandbox",
    "--disable-dev-shm-usage",
    "--disable-gpu", // CPU/Swangle rendering on GH runners
    "--disable-software-rasterizer",
  ],
});

const page = await browser.newPage();
await page.setViewport({ width: 720, height: 1280, deviceScaleFactor: 1 });
page.on("pageerror", (e) => console.error("pageerror:", e.message));

console.log(`opening file://${html} (look=${look})…`);
await page.goto(`file://${html}`, { waitUntil: "networkidle0" });
await page.waitForFunction(() => window.__film !== undefined, { timeout: 60_000 });
await page.evaluate(() => window.__film.setTime(0));
console.log("film ready");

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
console.log(`done ${done} frames → ${out}`);
