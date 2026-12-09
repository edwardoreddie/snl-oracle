import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { SEASONS, SEASON_NUMBERS, SITE_DOMAIN, seasonYears } from "./src/logic.js";

/* ============================================================
   A PAGE FOR EVERY SEASON

   The site is one page, and a link preview is read by a robot that
   never runs the page. So a result link, /s/32?a=pretape, needs a
   real file at /s/32 whose head already names the season and points
   at that season's picture. This writes those 52 files after the
   build: each is the built index.html with its title and its
   og: and twitter: tags swapped.

   The pictures are public/share/s<N>.png. They are drawn by the same
   code as the share image (src/lib/share.js, the "link" shape) and
   saved by audit/link-previews.mjs. A season with no picture yet
   falls back to the generic one, so a new season never ships a
   broken preview.
   ============================================================ */

const escapeHtml = (text) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function seasonHead(season, hasPicture) {
  const meta = SEASONS[season];
  const origin = `https://${SITE_DOMAIN}`;
  const title = `My peak SNL season is Season ${season}, ${meta.title}.`;
  const description = `Saturday Night Live has had ${SEASON_NUMBERS.length} seasons. The SNL Oracle picked mine in nine questions. Which season is yours?`;
  return {
    pageTitle: `Season ${season}, ${seasonYears(season)}: ${meta.title}. The SNL Oracle`,
    title,
    description,
    url: `${origin}/s/${season}`,
    image: hasPicture ? `${origin}/share/s${season}.png` : `${origin}/og-image.png`,
    alt: `My peak SNL season: Season ${season}, ${seasonYears(season)}, ${meta.title}. Which season is yours? ${SITE_DOMAIN}`,
  };
}

function withSeasonHead(html, head) {
  const set = (source, attribute, key, value) => {
    const pattern = new RegExp(`(<meta ${attribute}="${key}" content=")[^"]*(")`);
    if (!pattern.test(source)) throw new Error(`season pages: index.html has no ${key} tag to fill`);
    return source.replace(pattern, (_, open, close) => `${open}${escapeHtml(value)}${close}`);
  };
  let out = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(head.pageTitle)}</title>`);
  out = set(out, "property", "og:title", head.title);
  out = set(out, "property", "og:description", head.description);
  out = set(out, "property", "og:url", head.url);
  out = set(out, "property", "og:image", head.image);
  out = set(out, "property", "og:image:alt", head.alt);
  out = set(out, "name", "twitter:title", head.title);
  out = set(out, "name", "twitter:description", head.description);
  out = set(out, "name", "twitter:image", head.image);
  return out;
}

function seasonPages() {
  let outDir = "dist";
  let root = process.cwd();
  return {
    name: "snl-oracle-season-pages",
    apply: "build",
    configResolved(config) {
      root = config.root;
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const indexFile = path.join(outDir, "index.html");
      if (!fs.existsSync(indexFile)) return;
      const html = fs.readFileSync(indexFile, "utf8");
      let pictures = 0;
      for (const season of SEASON_NUMBERS) {
        const hasPicture = fs.existsSync(path.join(root, "public", "share", `s${season}.png`));
        if (hasPicture) pictures += 1;
        const dir = path.join(outDir, "s", String(season));
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, "index.html"), withSeasonHead(html, seasonHead(season, hasPicture)));
      }
      // eslint-disable-next-line no-console
      console.log(`season pages: ${SEASON_NUMBERS.length} written, ${pictures} with their own picture`);
    },
  };
}

export default defineConfig({
  plugins: [react(), seasonPages()],
});
