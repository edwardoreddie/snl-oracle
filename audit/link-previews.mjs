// Draws the picture that shows under a pasted result link, one per season,
// into public/share/s<N>.png. vite.config.js points each season's page at its
// picture. Rerun this when a season is added or a year name changes:
//
//     node audit/link-previews.mjs
//
// It needs Playwright, which the site itself does not use. Once per machine:
//     npm i --no-save playwright && npx playwright install chromium
// To use a Playwright or a Chrome that is already installed somewhere else:
//     PLAYWRIGHT_FROM=/folder/with/node_modules  CHROME=/path/to/chrome  node audit/link-previews.mjs
//
// The pictures are drawn by src/lib/share.js (the "link" shape), the same code
// that draws the share image, so they cannot drift from it. If Python with
// Pillow is around, each file is squeezed to a 64-colour palette afterwards,
// which cuts it to about a quarter of the size with no visible change.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public", "share");

let chromium;
try {
  ({ chromium } = await import("playwright"));
} catch (e) {
  const from = process.env.PLAYWRIGHT_FROM;
  if (!from) {
    console.error("This needs Playwright once: npm i --no-save playwright && npx playwright install chromium");
    process.exit(1);
  }
  ({ chromium } = createRequire(path.join(from, "noop.js"))("playwright"));
}

const server = await createServer({ root, logLevel: "error", server: { port: 0, strictPort: false } });
await server.listen();
const address = server.httpServer.address();
const base = `http://localhost:${address.port}`;

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ["--no-sandbox"] } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(base, { waitUntil: "load" });
await page.waitForTimeout(800);

const seasons = await page.evaluate(async () => (await import("/src/logic.js")).SEASON_NUMBERS);
fs.mkdirSync(outDir, { recursive: true });
let bytes = 0;
for (const season of seasons) {
  const dataUrl = await page.evaluate(async (s) => (await import("/src/lib/share.js")).generateShareImage(s, null, "link"), season);
  const file = path.join(outDir, `s${season}.png`);
  fs.writeFileSync(file, Buffer.from(dataUrl.split(",")[1], "base64"));
}
await browser.close();
await server.close();

// Leftovers from a season that no longer exists would be served forever.
for (const name of fs.readdirSync(outDir)) {
  const match = name.match(/^s(\d+)\.png$/);
  if (match && !seasons.includes(Number(match[1]))) fs.unlinkSync(path.join(outDir, name));
}

const squeeze = spawnSync("python3", ["-c", `
import sys, glob
from PIL import Image
for f in glob.glob(sys.argv[1] + "/s*.png"):
    im = Image.open(f).convert("RGB")
    im.quantize(colors=64, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(f, optimize=True)
`, outDir], { encoding: "utf8" });

for (const season of seasons) bytes += fs.statSync(path.join(outDir, `s${season}.png`)).size;
console.log(`${seasons.length} link pictures in public/share, ${(bytes / 1024 / 1024).toFixed(1)} MB in all${squeeze.status === 0 ? ", squeezed to a 64-colour palette" : " (not squeezed: Python with Pillow was not found, which is fine)"}`);
