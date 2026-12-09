import { SEASONS, HOT_TAKES, SITE_DOMAIN, STORY_WIDTH, STORY_HEIGHT, seasonYears } from "../logic.js";

/* ============================================================
   THE STORY IMAGE (1080 x 1920)

   The one asset that leaves the site, so it has to look like the
   site: the plum black gradient, Limelight for the title, a bulb
   strip, and a gold hairline. The domain is written out here on
   purpose, so a Vercel preview never prints its own address.
   ============================================================ */

function wrap(ctx, text, maxWidth) {
  const lines = [];
  let line = "";
  text.split(/\s+/).forEach((word) => {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  });
  if (line) lines.push(line);
  return lines;
}

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

export async function generateStoryImage(season, archetype) {
  const meta = SEASONS[season];
  if (!meta) return null;
  const hotTake = HOT_TAKES[season];
  const W = STORY_WIDTH;
  const H = STORY_HEIGHT;

  // Canvas falls back to a system face without warning if a font is still loading.
  if (typeof document !== "undefined" && document.fonts) {
    try {
      await Promise.all([
        document.fonts.load("72px Limelight"),
        document.fonts.load('400 520px "Archivo Black"'),
        document.fonts.load("italic 38px Newsreader"),
        document.fonts.load('500 22px "DM Mono"'),
      ]);
    } catch (e) { /* draw with fallbacks */ }
  }

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#1a1424");
  bg.addColorStop(0.55, "#0a0710");
  bg.addColorStop(1, "#050306");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  const bulbStrip = (y) => {
    const count = 15;
    const gap = W / (count + 1);
    for (let i = 1; i <= count; i++) {
      ctx.beginPath();
      ctx.arc(i * gap, y, 7, 0, Math.PI * 2);
      ctx.fillStyle = "#ffc847";
      ctx.shadowColor = "#ffc847";
      ctx.shadowBlur = 18;
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  };
  const hairline = (y) => {
    ctx.fillStyle = "#ffc847";
    ctx.globalAlpha = 0.5;
    ctx.fillRect(110, y, W - 220, 2);
    ctx.globalAlpha = 1;
  };

  bulbStrip(70);
  hairline(120);

  ctx.fillStyle = "#f4f1de";
  ctx.font = "72px Limelight, Georgia, serif";
  ctx.shadowColor = "rgba(255, 200, 71, 0.45)";
  ctx.shadowBlur = 26;
  ctx.fillText("The SNL Oracle", W / 2, 250);
  ctx.shadowBlur = 0;

  ctx.fillStyle = "#a89684";
  ctx.font = '500 22px "DM Mono", "Courier New", monospace';
  ctx.fillText("F I N D   Y O U R   P E A K   S N L   S E A S O N", W / 2, 310);

  ctx.fillStyle = "#cdbda6";
  ctx.font = "italic 34px Newsreader, Georgia, serif";
  ctx.fillText("My peak season is", W / 2, 440);

  ctx.fillStyle = "#f4f1de";
  ctx.font = '400 500px "Archivo Black", "Arial Black", sans-serif';
  ctx.fillText(`S${season}`, W / 2, 870);

  ctx.fillStyle = "#cdbda6";
  ctx.font = '400 64px "Archivo Black", "Arial Black", sans-serif';
  ctx.fillText(seasonYears(season), W / 2, 960);

  let y = 1040;
  ctx.fillStyle = "#ffc847";
  ctx.font = "italic 44px Newsreader, Georgia, serif";
  wrap(ctx, `${capitalize(meta.title)}.`, W - 220).forEach((line, i) => ctx.fillText(line, W / 2, y + i * 56));
  y += 56 * wrap(ctx, `${capitalize(meta.title)}.`, W - 220).length;

  if (hotTake) {
    y += 56;
    ctx.fillStyle = "#cdbda6";
    ctx.font = "italic 36px Newsreader, Georgia, serif";
    const lines = wrap(ctx, `“${hotTake}”`, W - 240);
    lines.forEach((line, i) => ctx.fillText(line, W / 2, y + i * 52));
    y += lines.length * 52;
  }

  y += 44;
  hairline(y);

  y += 74;
  ctx.fillStyle = "#cdbda6";
  ctx.font = "italic 30px Newsreader, Georgia, serif";
  ctx.fillText("I'm", W / 2, y);

  y += 70;
  ctx.fillStyle = "#f4f1de";
  ctx.font = '400 54px "Archivo Black", "Arial Black", sans-serif';
  ctx.fillText(archetype.name, W / 2, y);

  ctx.fillStyle = "#a89684";
  ctx.font = '500 24px "DM Mono", "Courier New", monospace';
  ctx.fillText("F I N D   Y O U R S   A T", W / 2, 1720);

  ctx.fillStyle = "#ffc847";
  ctx.font = "40px Limelight, Georgia, serif";
  ctx.fillText(SITE_DOMAIN, W / 2, 1785);

  hairline(1840);
  bulbStrip(1880);

  return canvas.toDataURL("image/png");
}
