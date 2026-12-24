/**
 * Cloud capture for the door-closer film (GitHub Actions / headless Chromium via puppeteer).
 *
 * Serves the repo root on 127.0.0.1, opens the static film page, drives
 * window.__film.setTime(t) and writes canvas frames (master profile: 2x PNG).
 *
 *   node scripts/capture-doorcloser.mjs --mode=stills --page=doorcloser-film.html \
 *     --script=/scripts/why-shop-doors-close-themselves.json --profile=master --scale=2 \
 *     --times=2,20.3 --out=out/stills
 *
 *   node scripts/capture-doorcloser.mjs --mode=frames --page=doorcloser-film.html \
 *     --script=/scripts/why-shop-doors-close-themselves.json --profile=master --scale=2 \
 *     --from=0 --to=100 --fps=30 --duration=36 --out=out/frames
 */
import http from "node:http";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import puppeteer from "puppeteer";

const arg = (name, fallback) => {
  const hit = process.argv.find((item) => item.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};

const mode = arg("mode", "frames");
const root = path.resolve(arg("root", process.cwd()));
const pageName = arg("page", "doorcloser-film.html");
const scriptUrl = arg("script", "/scripts/why-shop-doors-close-themselves.json");
const profile = arg("profile", "master");
const scale = Number(arg("scale", "2"));
const width = Number(arg("width", "720"));
const height = Number(arg("height", "1280"));
const fps = Number(arg("fps", "30"));
const duration = Number(arg("duration", "36"));
const out = path.resolve(arg("out", "out/frames"));
const format = arg("format", profile === "master" ? "png" : "jpg");
const quality = Number(arg("quality", "1"));
const batch = Number(arg("batch", "48"));
const mime = format === "png" ? "image/png" : "image/jpeg";
const ext = format === "png" ? "png" : "jpg";
const expectW = Math.round(width * scale);
const expectH = Math.round(height * scale);
const times = arg("times", "")
  .split(",")
  .map((s) => Number(s.trim()))
  .filter((n) => Number.isFinite(n));

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".mp3": "audio/mpeg",
  ".mp4": "video/mp4",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".hdr": "application/octet-stream",
  ".svg": "image/svg+xml",
};

const server = http.createServer((req, res) => {
  let rel;
  try {
    rel = decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname);
  } catch {
    res.writeHead(400);
    res.end("bad request");
    return;
  }
  if (rel === "/") rel = "/index.html";
  const file = path.resolve(path.join(root, rel));
  if (file !== root && !file.startsWith(root + path.sep)) {
    res.writeHead(403);
    res.end("forbidden");
    return;
  }
  fs.readFile(file, (err, data) => {
    if (!err) {
      res.writeHead(200, {
        "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream",
        "Cache-Control": "no-store",
      });
      res.end(data);
      return;
    }
    /* large binary assets (e.g. remy.fbx) are stored in GitHub as <name>.partNNN pieces;
       stitch them back together so the page still sees one normal file */
    assembleParts(file).then(
      (joined) => {
        if (!joined) {
          res.writeHead(404);
          res.end("not found");
          return;
        }
        res.writeHead(200, { "Content-Type": "application/octet-stream", "Cache-Control": "no-store" });
        res.end(joined);
      },
      () => {
        res.writeHead(404);
        res.end("not found");
      },
    );
  });
});

async function assembleParts(file) {
  const dir = path.dirname(file);
  const prefix = path.basename(file) + ".part";
  let names;
  try {
    names = (await fsp.readdir(dir)).filter((n) => n.startsWith(prefix)).sort();
  } catch {
    return null;
  }
  if (!names.length) return null;
  const chunks = await Promise.all(names.map((n) => fsp.readFile(path.join(dir, n))));
  return Buffer.concat(chunks);
}
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const port = server.address().port;
const url = `http://127.0.0.1:${port}/${pageName}?capture=1&script=${encodeURIComponent(scriptUrl)}&profile=${encodeURIComponent(profile)}&scale=${scale}`;

await fsp.mkdir(out, { recursive: true });

const launch = () =>
  puppeteer.launch({
    headless: true,
    protocolTimeout: 600_000,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--ignore-gpu-blocklist",
      "--enable-unsafe-swiftshader",
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--hide-scrollbars",
      "--force-color-profile=srgb",
      "--disable-background-timer-throttling",
      "--disable-renderer-backgrounding",
      "--disable-backgrounding-occluded-windows",
    ],
  });

let loggedRenderer = false;
const openPage = async () => {
  const browser = await launch();
  try {
    const page = await browser.newPage();
    await page.setViewport({ width, height, deviceScaleFactor: 1 });
    let consoleCount = 0;
    page.on("pageerror", (error) => console.error("pageerror:", error.message));
    page.on("console", (msg) => {
      const t = msg.type();
      if ((t === "error" || t === "warning") && consoleCount < 24) {
        consoleCount++;
        console.error(`page-console[${t}]: ${msg.text().slice(0, 400)}`);
      }
    });
    await page.goto(url, { waitUntil: "load", timeout: 180_000 });
    await page.waitForFunction(() => window.__film !== undefined, { timeout: 240_000 });
    await page.evaluate(() => window.__filmReady);
    await page.evaluate(() => document.fonts.ready);
    if (!loggedRenderer) {
      loggedRenderer = true;
      const info = await page.evaluate(() => {
        const c = document.createElement("canvas");
        const g = c.getContext("webgl2") || c.getContext("webgl");
        if (!g) return "no webgl";
        const ext = g.getExtension("WEBGL_debug_renderer_info");
        return ext ? g.getParameter(ext.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER);
      });
      console.log(`capture renderer: ${info}`);
      console.log(`opened ${url}`);
    }
    return { browser, page };
  } catch (error) {
    await browser.close().catch(() => {});
    throw error;
  }
};

const capture = async (session, time) => {
  const shot = await session.page.evaluate(
    ({ value, mimeType, q }) => {
      window.__film.setTime(value);
      if (window.__webglLost === true) return { lost: true };
      const canvas = document.querySelector("#film");
      return { lost: false, width: canvas.width, height: canvas.height, dataUrl: canvas.toDataURL(mimeType, q) };
    },
    { value: time, mimeType: mime, q: quality },
  );
  if (shot.lost) throw new Error("WebGL context lost - frame discarded");
  if (shot.width !== expectW || shot.height !== expectH) {
    throw new Error(`capture page drew ${shot.width}x${shot.height}, expected ${expectW}x${expectH} (scale ${scale})`);
  }
  if (!shot.dataUrl || !shot.dataUrl.startsWith("data:image/")) throw new Error("capture returned no image data");
  return Buffer.from(shot.dataUrl.slice(shot.dataUrl.indexOf(",") + 1), "base64");
};

const captureWithRetry = async (state, time) => {
  try {
    return await capture(state.session, time);
  } catch (error) {
    console.error(`capture failed (${error.message}) - opening a fresh browser and retrying once`);
    await state.session.browser.close().catch(() => {});
    state.session = await openPage();
    try {
      return await capture(state.session, time);
    } catch (retryError) {
      await state.session.browser.close().catch(() => {});
      throw new Error(`capture failed again: ${retryError.message}`);
    }
  }
};

const state = { session: await openPage() };

try {
  if (mode === "stills") {
    if (!times.length) throw new Error("--mode=stills needs --times=a,b,c");
    const t0 = Date.now();
    await captureWithRetry(state, 0); // warm-up: compile shaders
    console.log(`warm-up done in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    for (const t of times) {
      const started = Date.now();
      const clamped = Math.min(duration - 0.001, Math.max(0, t));
      const buffer = await captureWithRetry(state, clamped);
      const name = `still_${clamped.toFixed(2).padStart(5, "0")}.${ext}`;
      await fsp.writeFile(path.join(out, name), buffer);
      console.log(`still t=${clamped.toFixed(2)}s -> ${name} (${(buffer.length / 1024).toFixed(0)} KB) in ${Date.now() - started}ms`);
    }
    console.log(`stills done (${times.length}) -> ${out}`);
  } else {
    const from = Number(arg("from", "0"));
    const to = Number(arg("to", String(Math.round(duration * fps))));
    const framePath = (i) => path.join(out, `frame_${String(i).padStart(5, "0")}.${ext}`);
    const pending = [];
    for (let i = from; i < to; i++) if (!fs.existsSync(framePath(i))) pending.push(i);
    if (!pending.length) {
      console.log("all frames already rendered");
    } else {
      const started = Date.now();
      let done = 0;
      for (const i of pending) {
        if (done > 0 && done % batch === 0) {
          await state.session.browser.close().catch(() => {});
          state.session = await openPage();
        }
        const time = Math.min(duration - 0.001, (i + 0.5) / fps);
        const buffer = await captureWithRetry(state, time);
        await fsp.writeFile(framePath(i), buffer);
        done++;
        if (done % 10 === 0 || done === pending.length) {
          const per = (Date.now() - started) / done;
          console.log(
            `frame ${i} (${from}..${to - 1}) - ${Math.round(per)}ms/frame - eta ${Math.round(((pending.length - done) * per) / 1000)}s`,
          );
        }
      }
      console.log(`done ${done} frames in ${Math.round((Date.now() - started) / 1000)}s`);
    }
  }
} finally {
  await state.session.browser.close().catch(() => {});
  server.close();
}
