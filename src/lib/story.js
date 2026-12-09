import { SEASONS, SEASON_NUMBERS, HOT_TAKES, SITE_DOMAIN, STORY_WIDTH, STORY_HEIGHT, seasonYears } from "../logic.js";

/* ============================================================
   THE STORY IMAGE (1080 x 1920)

   The one asset that leaves the site, so it is the site in one
   frame: the string of lights with one left on, and the last cue
   card under it. The domain is written out here on purpose, so a
   preview build never prints its own address.
   ============================================================ */

const STAGE = "#0f0f10";
const PAPER = "#f4f4f1";
const INK = "#131313";
const SOFT = "#55534d";
const DIM = "#aba89f";
const AMBER = "#ffc22e";
const FACE = '"Bricolage Grotesque Variable", "Helvetica Neue", Arial, sans-serif';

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
        document.fonts.load(`800 condensed 200px ${FACE}`),
        document.fonts.load(`700 60px ${FACE}`),
        document.fonts.load(`400 40px ${FACE}`),
      ]);
    } catch (e) { /* draw with fallbacks */ }
  }

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  ctx.fillStyle = STAGE;
  ctx.fillRect(0, 0, W, H);

  // The lights, in season order, with only this season left on.
  const edge = 64;
  const count = SEASON_NUMBERS.length;
  const span = W - edge * 2;
  SEASON_NUMBERS.forEach((s, i) => {
    const x = edge + (i / (count - 1)) * span;
    const y = i % 2 === 0 ? 96 : 122;
    const on = s === season;
    ctx.beginPath();
    ctx.arc(x, y, on ? 15 : 8, 0, Math.PI * 2);
    ctx.fillStyle = on ? AMBER : "#37373c";
    ctx.fill();
  });
  ctx.fillStyle = DIM;
  ctx.font = `400 30px ${FACE}`;
  SEASON_NUMBERS.filter((s) => (s - 1) % 10 === 0).forEach((s, i, all) => {
    const x = edge + ((s - 1) / (count - 1)) * span;
    ctx.textAlign = i === 0 ? "left" : i === all.length - 1 ? "right" : "center";
    ctx.fillText(String(SEASONS[s].year), i === all.length - 1 ? W - edge : x, 186);
  });
  ctx.textAlign = "left";

  ctx.fillStyle = PAPER;
  ctx.font = `400 40px ${FACE}`;
  ctx.fillText("The last light on is my season.", edge, 268);

  // The card.
  const cardTop = 330;
  const cardBottom = H - 150;
  ctx.fillStyle = PAPER;
  ctx.fillRect(edge, cardTop, span, cardBottom - cardTop);

  const pad = 56;
  const left = edge + pad;
  const inner = span - pad * 2;
  let y = cardTop + 130;

  ctx.fillStyle = INK;
  ctx.font = `700 76px ${FACE}`;
  ctx.fillText("My peak season", left, y);

  // Set the lines under the number first, so the number can give way to a long title.
  const setLines = (font, text) => { ctx.font = font; return wrap(ctx, text, inner); };
  const titleFont = `700 56px ${FACE}`;
  const takeFont = `400 40px ${FACE}`;
  const typeFont = `700 44px ${FACE}`;
  const titleLines = setLines(titleFont, `${seasonYears(season)}. ${capitalize(meta.title)}.`);
  const takeLines = hotTake ? setLines(takeFont, hotTake) : [];
  const typeLines = archetype?.name ? setLines(typeFont, `I am ${archetype.name}.`) : [];
  let below = 110 + (titleLines.length - 1) * 68;
  if (takeLines.length) below += 68 + 34 + (takeLines.length - 1) * 54;
  if (typeLines.length) below += (takeLines.length ? 54 : 68) + 40 + (typeLines.length - 1) * 56;

  // The season runs edge to edge when it can, and never crowds the foot of the card.
  const footClear = 124;
  const roomAbove = cardBottom - 48 - footClear - below - (y + 34);
  ctx.font = `800 condensed 560px ${FACE}`;
  const natural = ctx.measureText(`S${season}`).width || 1;
  const size = Math.max(360, Math.min(800, Math.floor((560 * (inner + 24)) / natural), Math.floor(roomAbove / 0.76)));
  ctx.font = `800 condensed ${size}px ${FACE}`;
  ctx.fillStyle = INK;
  y += Math.round(size * 0.76) + 34;
  ctx.fillText(`S${season}`, left - Math.round(size * 0.03), y);

  ctx.font = titleFont;
  y += 110;
  titleLines.forEach((line) => {
    ctx.fillText(line, left, y);
    y += 68;
  });

  if (takeLines.length) {
    y += 34;
    ctx.fillStyle = SOFT;
    ctx.font = takeFont;
    takeLines.forEach((line) => {
      ctx.fillText(line, left, y);
      y += 54;
    });
  }

  if (typeLines.length) {
    y += 40;
    ctx.fillStyle = INK;
    ctx.font = typeFont;
    typeLines.forEach((line) => {
      ctx.fillText(line, left, y);
      y += 56;
    });
  }

  // The card's foot.
  ctx.fillStyle = SOFT;
  ctx.font = `400 32px ${FACE}`;
  ctx.fillText("Goodnights, 1:00", left, cardBottom - 48);
  ctx.textAlign = "right";
  ctx.fillText("The SNL Oracle", edge + span - pad, cardBottom - 48);
  ctx.textAlign = "left";

  // Under the card: where to get your own.
  ctx.fillStyle = PAPER;
  ctx.font = `800 52px ${FACE}`;
  ctx.fillText(SITE_DOMAIN, edge, H - 62);
  ctx.fillStyle = DIM;
  ctx.font = `400 36px ${FACE}`;
  ctx.textAlign = "right";
  ctx.fillText("Find yours.", W - edge, H - 62);

  return canvas.toDataURL("image/png");
}
