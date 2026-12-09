import { SEASONS, SEASON_NUMBERS, HOT_TAKES, SITE_DOMAIN, seasonYears } from "../logic.js";

/* ============================================================
   THE SHARE IMAGE

   The one asset that leaves the site. It has to make sense to
   someone who has never seen the site, so every shape answers
   the same four questions in plain words: what show, how many
   seasons, whose result is this, and where do I get mine.

   Three shapes, one drawing:
     post   1080 x 1350   a feed post. The default.
     story  1080 x 1920   full screen. Nothing sits in the top or
                          bottom 260px, where story apps put their
                          own controls.
     link   1200 x 630    the picture under a pasted link.

   The domain is written out here on purpose, so a preview build
   never prints its own address.
   ============================================================ */

export const SHARE_FORMATS = {
  post: { id: "post", label: "Post", width: 1080, height: 1350, top: 58, bottom: 1292, title: [48, 58], quote: [33, 44], typeLine: false },
  story: { id: "story", label: "Story", width: 1080, height: 1920, top: 262, bottom: 1640, title: [54, 64], quote: [38, 51], typeLine: true },
  link: { id: "link", label: "Link preview", width: 1200, height: 630 },
};

const STAGE = "#0f0f10";
const PAPER = "#f4f4f1";
const INK = "#131313";
const SOFT = "#55534d";
const DIM = "#aba89f";
const AMBER = "#ffc22e";
const OFF = "#37373c";
const FACE = '"Bricolage Grotesque Variable", "Helvetica Neue", Arial, sans-serif';

// The heavy condensed cut draws its capitals at about this share of the font size.
const CAP = 0.76;

const font = (weight, size, condensed = false) => `${weight} ${condensed ? "condensed " : ""}${size}px ${FACE}`;
const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

// A lone initial stays with the name in front of it: "David S." never ends a line on "David".
const glue = (text) => text.replace(/ ([A-Z]\.)(?= )/g, "\u00a0$1");

function wrap(ctx, text, maxWidth) {
  const lines = [];
  let line = "";
  glue(text).split(/ +/).forEach((word) => {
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

// Headings look better with lines of about the same length than with one word
// left over, so this narrows the measure as far as it goes without adding a line.
function wrapEven(ctx, text, maxWidth) {
  const lines = wrap(ctx, text, maxWidth);
  if (lines.length < 2) return lines;
  let best = lines;
  for (let width = maxWidth - 16; width > maxWidth * 0.45; width -= 16) {
    const attempt = wrap(ctx, text, width);
    if (attempt.length > lines.length) break;
    best = attempt;
  }
  return best;
}

// One paragraph set in more than one weight or colour. Returns lines of placed words.
function wrapRuns(ctx, runs, maxWidth) {
  const lines = [[]];
  let width = 0;
  runs.forEach((run) => {
    run.text.split(/\s+/).filter(Boolean).forEach((word) => {
      ctx.font = run.font;
      const wordWidth = ctx.measureText(word).width;
      let lead = lines[lines.length - 1].length ? ctx.measureText(" ").width : 0;
      if (width + lead + wordWidth > maxWidth && lines[lines.length - 1].length) {
        lines.push([]);
        width = 0;
        lead = 0;
      }
      lines[lines.length - 1].push({ word, font: run.font, color: run.color, x: width + lead });
      width += lead + wordWidth;
    });
  });
  return lines;
}

function drawRuns(ctx, lines, x, y, lineHeight) {
  lines.forEach((line, i) => line.forEach((item) => {
    ctx.font = item.font;
    ctx.fillStyle = item.color;
    ctx.fillText(item.word, x + item.x, y + i * lineHeight);
  }));
}

// The largest size, from `size` down to `floor`, at which the text fits on one line.
function fit(ctx, text, makeFont, size, floor, maxWidth) {
  let s = size;
  ctx.font = makeFont(s);
  while (s > floor && ctx.measureText(text).width > maxWidth) {
    s -= 1;
    ctx.font = makeFont(s);
  }
  return s;
}

// The lights in season order, with only this season left on.
function drawLights(ctx, { x, y, span, season, r, rOn, drop, yearSize = 0, yearGap = 0 }) {
  const count = SEASON_NUMBERS.length;
  SEASON_NUMBERS.forEach((s, i) => {
    const on = s === season;
    ctx.beginPath();
    ctx.arc(x + (i / (count - 1)) * span, i % 2 === 0 ? y : y + drop, on ? rOn : r, 0, Math.PI * 2);
    ctx.fillStyle = on ? AMBER : OFF;
    ctx.fill();
  });
  if (!yearSize) return;
  ctx.fillStyle = DIM;
  ctx.font = font(400, yearSize);
  const marks = SEASON_NUMBERS.filter((s) => (s - 1) % 10 === 0);
  marks.forEach((s, i) => {
    const last = i === marks.length - 1;
    ctx.textAlign = i === 0 ? "left" : last ? "right" : "center";
    const at = i === 0 ? x - r : last ? x + span + r : x + ((s - 1) / (count - 1)) * span;
    ctx.fillText(String(SEASONS[s].year), at, y + drop + yearGap);
  });
  ctx.textAlign = "left";
}

const contextLines = () => [
  `Saturday Night Live has had ${SEASON_NUMBERS.length} seasons.`,
  "The SNL Oracle picked mine.",
];
const ASK = "Which season is yours?";
const HOW = "Nine questions. About two minutes.";

/* ---------- post and story ---------- */

function drawPortrait(ctx, f, season, archetype) {
  const W = f.width;
  const H = f.height;
  const edge = 64;
  const span = W - edge * 2;
  const meta = SEASONS[season];
  const hotTake = HOT_TAKES[season];

  ctx.fillStyle = STAGE;
  ctx.fillRect(0, 0, W, H);

  // Everything is measured first, as distances from the top of the stack,
  // so the stack can be centred in the safe part of the frame.
  const pad = 52;
  const left = edge + pad;
  const inner = span - pad * 2;

  const LIGHTS = 100;          // bulbs and the row of years
  const CONTEXT_1 = 72;        // from the years to the first line of context
  const CONTEXT_2 = 54;
  const CARD_GAP = 46;
  const HEAD = 98;             // card top to the "My peak SNL season" baseline
  const NUMBER_GAP = 34;
  const TITLE_GAP = 88;        // number baseline to the first line under it
  const CARD_FOOT = 54;        // last baseline to the card's bottom edge
  const ASK_GAP = 104;         // card bottom to the question's baseline
  const DOMAIN_GAP = 82;       // question to the address under it

  const [titleSize, titleLead] = f.title;
  const [quoteSize, quoteLead] = f.quote;
  const QUOTE_GAP = Math.round(titleSize * 1.15);
  const TYPE_GAP = 66;
  const titleFont = font(700, titleSize);
  const typeFont = font(700, 42);
  const typeLead = 52;

  ctx.font = titleFont;
  const titleLines = wrapEven(ctx, `${seasonYears(season)}. ${capitalize(meta.title)}.`, inner);
  const quoteLines = hotTake
    ? wrapRuns(ctx, [
      { text: "The Oracle says:", font: font(700, quoteSize), color: INK },
      { text: `“${hotTake}”`, font: font(400, quoteSize), color: SOFT },
    ], inner)
    : [];
  ctx.font = typeFont;
  // The post leaves the type line to the caption, so every season keeps a big number.
  const typeLines = f.typeLine && archetype?.name ? wrapEven(ctx, `It calls me ${archetype.name}.`, inner) : [];
  const showQuote = quoteLines.length > 0;
  const showType = typeLines.length > 0;

  // What sits under the number. The number gets whatever height is left.
  const fixed = LIGHTS + CONTEXT_1 + CONTEXT_2 + CARD_GAP + HEAD + NUMBER_GAP + CARD_FOOT + ASK_GAP + DOMAIN_GAP;
  const room = f.bottom - f.top - fixed;
  let below = TITLE_GAP + (titleLines.length - 1) * titleLead;
  if (showQuote) below += QUOTE_GAP + (quoteLines.length - 1) * quoteLead;
  if (showType) below += TYPE_GAP + (typeLines.length - 1) * typeLead;

  // The season runs edge to edge when it can.
  ctx.font = font(800, 560, true);
  const natural = ctx.measureText(`S${season}`).width || 1;
  const size = Math.max(200, Math.min(Math.floor((560 * (inner + 24)) / natural), Math.floor((room - below) / CAP)));
  const cap = Math.round(size * CAP);

  const stack = fixed + cap + below;
  let y = f.top + Math.max(0, Math.round((f.bottom - f.top - stack) / 2));

  // 1. The lights: every season, and the one still on.
  drawLights(ctx, { x: edge + 8, y: y + 16, span: span - 16, season, r: 7.5, rOn: 14, drop: 25, yearSize: 27, yearGap: 56 });
  y += LIGHTS;

  // 2. What this is.
  const [what, how] = contextLines();
  y += CONTEXT_1;
  ctx.fillStyle = PAPER;
  ctx.font = font(700, fit(ctx, what, (s) => font(700, s), 46, 34, span));
  ctx.fillText(what, edge, y);
  y += CONTEXT_2;
  ctx.fillStyle = DIM;
  ctx.font = font(400, fit(ctx, how, (s) => font(400, s), 38, 28, span));
  ctx.fillText(how, edge, y);

  // 3. The card.
  const cardTop = y + CARD_GAP;
  const cardHeight = HEAD + NUMBER_GAP + cap + below + CARD_FOOT;
  ctx.fillStyle = PAPER;
  ctx.fillRect(edge, cardTop, span, cardHeight);

  y = cardTop + HEAD;
  ctx.fillStyle = INK;
  ctx.font = font(700, 60);
  ctx.fillText("My peak SNL season", left, y);

  y += NUMBER_GAP + cap;
  ctx.font = font(800, size, true);
  ctx.fillText(`S${season}`, left - Math.round(size * 0.03), y);

  y += TITLE_GAP;
  ctx.font = titleFont;
  titleLines.forEach((line, i) => ctx.fillText(line, left, y + i * titleLead));
  y += (titleLines.length - 1) * titleLead;

  if (showQuote) {
    y += QUOTE_GAP;
    drawRuns(ctx, quoteLines, left, y, quoteLead);
    y += (quoteLines.length - 1) * quoteLead;
  }
  if (showType) {
    y += TYPE_GAP;
    ctx.fillStyle = INK;
    ctx.font = typeFont;
    typeLines.forEach((line, i) => ctx.fillText(line, left, y + i * typeLead));
  }

  // 4. The invitation.
  y = cardTop + cardHeight + ASK_GAP;
  ctx.fillStyle = PAPER;
  ctx.font = font(800, fit(ctx, ASK, (s) => font(800, s), 72, 54, span));
  ctx.fillText(ASK, edge, y);
  y += DOMAIN_GAP;
  ctx.fillStyle = AMBER;
  ctx.font = font(800, 58);
  ctx.fillText(SITE_DOMAIN, edge, y);
  const domainWidth = ctx.measureText(SITE_DOMAIN).width;
  ctx.fillStyle = DIM;
  ctx.font = font(400, fit(ctx, HOW, (s) => font(400, s), 34, 24, span - domainWidth - 36));
  ctx.textAlign = "right";
  ctx.fillText(HOW, W - edge, y);
  ctx.textAlign = "left";
}

/* ---------- the picture under a pasted link ---------- */

function drawLink(ctx, f, season) {
  const W = f.width;
  const H = f.height;
  const meta = SEASONS[season];
  const edge = 44;

  ctx.fillStyle = STAGE;
  ctx.fillRect(0, 0, W, H);

  // The card, on the left.
  const cardWidth = 656;
  const cardHeight = H - edge * 2;
  const pad = 40;
  const left = edge + pad;
  const inner = cardWidth - pad * 2;
  ctx.fillStyle = PAPER;
  ctx.fillRect(edge, edge, cardWidth, cardHeight);

  ctx.fillStyle = INK;
  ctx.font = font(700, 42);
  const headBase = edge + pad + 32;
  ctx.fillText("My peak SNL season", left, headBase);

  const titleLead = 44;
  ctx.font = font(700, 36);
  const titleLines = wrapEven(ctx, `${seasonYears(season)}. ${capitalize(meta.title)}.`, inner);
  const lastTitle = edge + cardHeight - pad - 2;
  const firstTitle = lastTitle - (titleLines.length - 1) * titleLead;

  const room = firstTitle - 62 - (headBase + 26);
  ctx.font = font(800, 560, true);
  const natural = ctx.measureText(`S${season}`).width || 1;
  const size = Math.min(Math.floor((560 * (inner + 16)) / natural), Math.floor(room / CAP));
  ctx.font = font(800, size, true);
  ctx.fillText(`S${season}`, left - Math.round(size * 0.03), headBase + 26 + Math.round(size * CAP));

  ctx.font = font(700, 36);
  titleLines.forEach((line, i) => ctx.fillText(line, left, firstTitle + i * titleLead));

  // What it is and where to get one, on the right.
  const right = edge + cardWidth + 44;
  const column = W - edge - right;
  drawLights(ctx, { x: right + 5, y: edge + 12, span: column - 10, season, r: 3.4, rOn: 8, drop: 13 });

  const [what, how] = contextLines();
  let y = edge + 92;
  ctx.fillStyle = PAPER;
  ctx.font = font(700, 36);
  wrapEven(ctx, what, column).forEach((line) => { ctx.fillText(line, right, y); y += 44; });
  y += 12;
  ctx.fillStyle = DIM;
  ctx.font = font(400, 29);
  wrap(ctx, how, column).forEach((line) => { ctx.fillText(line, right, y); y += 38; });

  const domainBase = H - edge - 4;
  ctx.fillStyle = AMBER;
  ctx.font = font(800, 46);
  ctx.fillText(SITE_DOMAIN, right, domainBase);
  ctx.fillStyle = PAPER;
  ctx.font = font(800, 50);
  const askLines = wrapEven(ctx, ASK, column);
  askLines.forEach((line, i) => ctx.fillText(line, right, domainBase - 72 - (askLines.length - 1 - i) * 56));
}

// What a screen reader, or a broken image, says in place of the picture.
export function shareAlt(season, archetype) {
  const meta = SEASONS[season];
  if (!meta) return "";
  return `Share image. My peak SNL season: Season ${season} of ${SEASON_NUMBERS.length}, ${seasonYears(season)}, ${meta.title}.${archetype?.name ? ` It calls me ${archetype.name}.` : ""} ${ASK} ${SITE_DOMAIN}`;
}

export async function generateShareImage(season, archetype, formatId = "post") {
  const f = SHARE_FORMATS[formatId] || SHARE_FORMATS.post;
  if (!SEASONS[season]) return null;

  // Canvas falls back to a system face without warning if a font is still loading.
  if (typeof document !== "undefined" && document.fonts) {
    try {
      await Promise.all([
        document.fonts.load(font(800, 200, true)),
        document.fonts.load(font(700, 60)),
        document.fonts.load(font(400, 40)),
      ]);
    } catch (e) { /* draw with fallbacks */ }
  }

  const canvas = document.createElement("canvas");
  canvas.width = f.width;
  canvas.height = f.height;
  const ctx = canvas.getContext("2d");
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  if (f.id === "link") drawLink(ctx, f, season);
  else drawPortrait(ctx, f, season, archetype);

  return canvas.toDataURL("image/png");
}
