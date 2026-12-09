// SNL Oracle simulator.
// Run from the project folder:   node audit/sim.js
//
// It plays the real quiz (the same nextQuestion the site uses) thousands of
// times and prints the numbers worth watching. Rerun it after any change to
// src/logic.js or anything in src/data/. Every TARGET line should hold.
//
//   0  data check          names, seasons, and lanes all exist
//   1  random answers      no season should be a magnet, none should be unwinnable
//   2  which questions     the two chosen rounds should vary with the fan
//   3  coverage            eras with no answer that fits
//   4  recovery            a simulated fan of season N should get season N back
//   5  named profiles      five real taste profiles land where they should
//   6  the marquee         how many bulbs are lit after each round
//   7  the readings        age guesses, the one you left out, where to go next
//   8  catalog             every season has sketches to send people to
//   9  cast pick           what one cast pick is worth
//  10  easter eggs         every fact points at the cast table, and real names never trip one

import * as L from "../src/logic.js";
import { CHARACTERS, NOT_CAST, findEgg } from "../src/data/eggs.js";
import fs from "node:fs";

const LAST = L.LAST_SEASON;
const pct = (n, d) => (100 * n / d).toFixed(1) + "%";

function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (arr, rng) => arr[Math.floor(rng() * arr.length)];
function shuffle(a, rng) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function weightedPick(items, weights, rng) {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (let i = 0; i < items.length; i++) { r -= weights[i]; if (r <= 0) return items[i]; }
  return items[items.length - 1];
}
function ranges(arr) {
  if (!arr.length) return "none";
  const out = []; let a = arr[0], b = arr[0];
  for (let i = 1; i <= arr.length; i++) {
    if (arr[i] === b + 1) b = arr[i];
    else { out.push(a === b ? `${a}` : `${a}-${b}`); a = arr[i]; b = arr[i]; }
  }
  return out.join(", ");
}
const byLabel = (q, frag) => q.options.find((o) => o.label.toLowerCase().includes(String(frag).toLowerCase()));

// Plays one quiz. `answer(question, picks)` returns the value to record.
export function play(answer) {
  const picks = [];
  const asked = [];
  const lit = [];
  for (;;) {
    const q = L.nextQuestion(picks);
    if (!q) break;
    asked.push(q.id);
    picks.push(L.makePick(q, answer(q, picks)));
    lit.push(L.litSeasons(picks));
  }
  const scores = L.scoreFromPicks(picks);
  // A relight is a bulb that had gone dark coming back on because the lead changed hands.
  let relights = 0;
  for (let i = 1; i < lit.length; i++) relights += lit[i].filter((s) => !lit[i - 1].includes(s)).length;
  return { picks, asked, lit: lit.map((x) => x.length), relights, scores, top: L.topSeasons(scores, 3) };
}

// ---------- 0. Data check ----------
console.log("=== 0. DATA CHECK ===");
const problems = L.dataProblems();
console.log(problems.length ? problems.map((p) => "  " + p).join("\n") : `  clean: ${L.ALL_CAST.length} cast, ${LAST} seasons, ${L.SKETCHES.length} sketches, ${L.MOMENT_OPTIONS.length} moments`);
console.log("TARGET: clean");
{
  // Each season's page points at its own link picture. A missing one falls back to the generic picture.
  const missing = L.SEASON_NUMBERS.filter((s) => !fs.existsSync(new URL(`../public/share/s${s}.png`, import.meta.url)));
  console.log(`  link pictures: ${L.SEASON_NUMBERS.length - missing.length} of ${L.SEASON_NUMBERS.length}${missing.length ? `. Missing: ${missing.map((s) => "S" + s).join(" ")}. Run node audit/link-previews.mjs` : ""}`);
  console.log("TARGET: every season has one");
}

// ---------- 1 and 2. Random answers ----------
const N = 20000;
const rng = mulberry32(42);
const randomAnswer = (q) => {
  if (q.type === "aspects") return shuffle([...L.ASPECT_IDS], rng).slice(0, 3);
  if (q.type === "multi-cast") return shuffle([...L.ALL_CAST], rng).slice(0, 1 + Math.floor(rng() * 3));
  return pick(q.options, rng);
};
const wins = {}; const askedCount = {}; const litSum = Array(L.TOTAL_ROUNDS).fill(0); const optionCounts = [];
for (let s = 1; s <= LAST; s++) wins[s] = 0;
for (let i = 0; i < N; i++) {
  const r = play((q) => { if (q.type === "single") optionCounts.push(q.options.length); return randomAnswer(q); });
  wins[r.top[0].season]++;
  [6, 7].forEach((round) => { const id = r.asked[round]; askedCount[id] = (askedCount[id] || 0) + 1; });
  r.lit.forEach((n, i) => { litSum[i] += n; });
}
const rows = Object.entries(wins).map(([s, w]) => [+s, w]).sort((a, b) => b[1] - a[1]);
console.log("\n=== 1. RANDOM ANSWERS, " + N + " quizzes: who wins? (even would be about " + (100 / LAST).toFixed(1) + "% each) ===");
console.log("Top 8:   " + rows.slice(0, 8).map(([s, w]) => `S${s} ${pct(w, N)}`).join("   "));
console.log("Max share: " + pct(rows[0][1], N) + "   TARGET: under 8%");
const starved = rows.filter(([, w]) => w / N < 0.003).map(([s]) => s).sort((a, b) => a - b);
console.log("Seasons under 0.3%: " + starved.length + "  (" + ranges(starved) + ")   TARGET: zero");

console.log("\n=== 2. THE TWO CHOSEN ROUNDS: how often each question is asked ===");
Object.entries(askedCount).sort((a, b) => b[1] - a[1]).forEach(([id, c]) => console.log(`  ${id.padEnd(12)} ${pct(c, N)}`));
console.log("TARGET: every question in each pool gets asked, none more than 70%");
console.log("Longest answer list shown: " + optionCounts.reduce((a, b) => Math.max(a, b), 0) + " options. Average: " + (optionCounts.reduce((a, b) => a + b, 0) / optionCounts.length).toFixed(1));

// ---------- 3. Coverage ----------
function gaps(options) {
  const set = new Set(); options.forEach((o) => Object.keys(o.weight || {}).forEach((s) => set.add(+s)));
  const g = []; for (let s = 1; s <= LAST; s++) if (!set.has(s)) g.push(s); return g;
}
console.log("\n=== 3. COVERAGE: seasons with no answer that fits ===");
L.ALL_SCORING_QUESTIONS.forEach((q) => { const g = gaps(q.options); if (g.length) console.log(`  ${q.id.padEnd(18)} ${String(g.length).padStart(2)} uncovered: ${ranges(g)}`); });
console.log("  (questions not listed cover every season)   TARGET: only the loose lane has gaps");

// ---------- 4. Recovery ----------
// A simulated fan of season S answers the way the tables say an S fan would,
// with some noise, and picks cast from that season. Does S come back?
function fanAnswer(season, noise, fanRng) {
  return (q) => {
    if (q.noScore) {
      // Lorne's theory, taken literally: they were about 16 when their season aired.
      const year = L.SEASONS[season].year;
      return q.options.find((o) => o.from && year >= o.from && year <= o.to) || q.options[q.options.length - 1];
    }
    if (q.type === "aspects") {
      const ids = [...L.ASPECT_IDS]; const out = [];
      while (out.length < 3) {
        const c = weightedPick(ids, ids.map((id) => (L.ASPECTS[id].weight[season] || 0) + 0.5), fanRng);
        out.push(c); ids.splice(ids.indexOf(c), 1);
      }
      return out;
    }
    if (q.type === "multi-cast") {
      const pool = L.castForSeason(season); const n = 1 + Math.floor(fanRng() * 3); const out = [];
      while (out.length < Math.min(n, pool.length)) {
        const c = fanRng() < noise ? pick(L.ALL_CAST, fanRng) : pick(pool, fanRng);
        if (!out.includes(c)) out.push(c);
      }
      return out;
    }
    if (fanRng() < noise) return pick(q.options, fanRng);
    const vals = q.options.map((o) => (o.weight || {})[season] || 0);
    const target = q.negate ? Math.min(...vals) : Math.max(...vals);
    return pick(q.options.filter((_, i) => vals[i] === target), fanRng);
  };
}
console.log("\n=== 4. RECOVERY: does a simulated fan of season S get S back? ===");
const fanAsked = {};
for (const noise of [0.1, 0.25]) {
  const fanRng = mulberry32(7); const T = 300;
  let exact = 0, w1 = 0, w2 = 0, top3 = 0, total = 0; const per = {};
  for (let s = 1; s <= LAST; s++) {
    let near = 0;
    for (let t = 0; t < T; t++) {
      const r = play(fanAnswer(s, noise, fanRng));
      if (noise === 0.1) [6, 7].forEach((round) => { fanAsked[r.asked[round]] = (fanAsked[r.asked[round]] || 0) + 1; });
      const d = Math.abs(r.top[0].season - s); total++;
      if (d === 0) exact++; if (d <= 1) { w1++; near++; } if (d <= 2) w2++;
      if (r.top.some((x) => x.season === s)) top3++;
    }
    per[s] = near / T;
  }
  const worst = Object.entries(per).sort((a, b) => a[1] - b[1]).slice(0, 6).map(([s, v]) => `S${s} ${(v * 100).toFixed(0)}%`).join("  ");
  console.log(`  noise ${noise}: exact ${pct(exact, total)}   within one ${pct(w1, total)}   within two ${pct(w2, total)}   in top three ${pct(top3, total)}`);
  console.log(`     hardest seasons (within one): ${worst}`);
}
console.log("  chosen rounds for these fans: " + Object.entries(fanAsked).sort((a, b) => b[1] - a[1]).map(([id, c]) => `${id} ${pct(c, LAST * 300)}`).join("  "));
console.log("TARGET at noise 0.1: exact above 75%, within one above 93%. (September's quiz: 79.5% and 94.7%.)");

// ---------- 4b. The hunch row ----------
// At the cast round the Oracle shows nine faces it thinks the fan is about to pick.
// Two kinds of fan: one who picks any three from their season, and one who picks
// the way people really do, mostly the stars.
console.log("\n=== 4b. THE HUNCH ROW: is a fan's pick already on screen at the cast round? ===");
{
  const starWeight = (name) => { const i = L.MARQUEE.indexOf(name); return i === -1 ? 0.15 : 0.4 + 2 * Math.exp(-i / 20); };
  for (const mode of ["any three from the season", "mostly the stars"]) {
    const hRng = mulberry32(11); let anyHit = 0, allHit = 0, total = 0, slots = 0;
    for (let s = 1; s <= LAST; s++) {
      for (let t = 0; t < 120; t++) {
        const answer = fanAnswer(s, 0.1, hRng);
        const picks = [];
        for (let round = 0; round < 5; round++) { const q = L.nextQuestion(picks); picks.push(L.makePick(q, answer(q, picks))); }
        const pool = [...L.castForSeason(s)]; const mine = [];
        while (mine.length < Math.min(3, pool.length)) {
          const c = mode.startsWith("any") ? pick(pool, hRng) : weightedPick(pool, pool.map(starWeight), hRng);
          mine.push(c); pool.splice(pool.indexOf(c), 1);
        }
        const row = L.castHunch(picks, 9);
        const hits = mine.filter((n) => row.includes(n)).length;
        total++; slots += hits; if (hits > 0) anyHit++; if (hits === mine.length) allHit++;
      }
    }
    console.log(`  ${mode.padEnd(26)} at least one of three in the row ${pct(anyHit, total)}   all three ${pct(allHit, total)}   average ${(slots / total).toFixed(2)} of 3`);
  }
}
console.log("TARGET: a fan who picks stars finds at least one of them in the row above 90% of the time.");

// ---------- 5. Named profiles ----------
console.log("\n=== 5. NAMED PROFILES (top 3 should sit inside the expected band) ===");
const profiles = [
  { name: "Eddie: Forte + Armisen, weird Update, Lonely Island, Forte 10-to-1", expect: "S31-35", band: [31, 35],
    monday: "van down by the river", lanes: ["update", "pretape", "ten-to-one"], cast: ["Will Forte", "Fred Armisen"],
    say: { "update-style": "Weird character", "pretape-type": "Lonely Island", "ten-to-one-flavor": "One man", moment: ["Dick in a Box", "Potato", "Betty White", "Stefon"], feel: "friend group", bores: "original-cast", alumni: "MacGruber", update: "Seth Meyers & Amy", "sketch-type": "weird one", "host-era": "Comedian", impression: "quiet years", "ten-to-one": "One man" } },
  { name: "70s fan: Gilda, Belushi, Aykroyd, punk bookings, raw theater feel", expect: "S1-5", band: [1, 5],
    monday: "wild and crazy", lanes: ["loose", "music", "update"], cast: ["Gilda Radner", "John Belushi", "Dan Aykroyd"],
    say: { "loose-flavor": "Raw downtown", "music-era": "Original punk", "update-style": "original desk", moment: ["Land Shark", "Blues Brothers", "Nerds"], feel: "New York theater", bores: "Heavy political", alumni: "Animal House", update: "Chevy", "sketch-type": "original repertory", "host-era": "Steve Martin", impression: "Ford", "ten-to-one": "Dark" } },
  { name: "Modern fan: Bowen, Sherman, Marcello, Sherman gross-outs, weird correspondents", expect: "S46-50", band: [46, 50],
    monday: "Domingo", lanes: ["recurring", "ten-to-one", "update"], cast: ["Bowen Yang", "Sarah Sherman", "Marcello Hernández"],
    say: { "recurring-type": "Modern", "ten-to-one-flavor": "Gross", "update-style": "Weird character", moment: ["Iceberg", "Lisa from Temecula", "Domingo"], feel: "friend group", bores: "original-cast", alumni: "Wicked", update: "Jost", "sketch-type": "weird one", "host-era": "Pop star", impression: "JAJ", "ten-to-one": "Gross" } },
  { name: "Mixed fan: Farley + Hader + McKinnon, loser characters, Jost/Che, Lonely Island", expect: "S31-37 or S18", band: [31, 37], also: [18],
    monday: "More cowbell", lanes: ["recurring", "update", "pretape"], cast: ["Chris Farley", "Bill Hader", "Kate McKinnon"],
    say: { "recurring-type": "Lovable losers", "update-style": "Cool detached", "pretape-type": "Lonely Island", moment: ["Matt Foley", "Stefon", "Dick in a Box"], feel: "friend group", bores: "original-cast", alumni: "Bridesmaids", update: "Seth Meyers solo", "sketch-type": "Recurring", "host-era": "Comedian", impression: "Baldwin", "ten-to-one": "Quiet" } },
  { name: "90s fan: Farley, Sandler, Hartman, losers, Norm at the desk", expect: "S16-22", band: [16, 22],
    monday: "Schwing", lanes: ["recurring", "update", "impressions"], cast: ["Chris Farley", "Adam Sandler", "Phil Hartman"],
    say: { "recurring-type": "Lovable losers", "update-style": "Deadpan", "celebrity-era": "Hartman", moment: ["Matt Foley", "Canteen Boy", "Coffee Talk"], feel: "one star", bores: "Weird 10-to-1", alumni: "Tommy Boy", update: "Norm", "sketch-type": "Recurring", "host-era": "repeat offender", impression: "Clinton", "ten-to-one": "star does" } },
];
function profileAnswer(p) {
  return (q) => {
    if (q.noScore) return byLabel(q, p.monday);
    if (q.type === "aspects") return p.lanes;
    if (q.type === "multi-cast") return p.cast;
    const want = [].concat(p.say[q.id] || []);
    for (const frag of want) { const hit = byLabel(q, frag); if (hit) return hit; }
    return q.options[0];
  };
}
let inBand = 0;
for (const p of profiles) {
  const r = play(profileAnswer(p));
  const ok = r.top.every((t) => (t.season >= p.band[0] && t.season <= p.band[1]) || (p.also || []).includes(t.season));
  if (ok) inBand++;
  console.log(`  ${ok ? "ok  " : "MISS"} ${p.name}\n       expect ${p.expect.padEnd(14)} got ${r.top.map((t) => `S${t.season} (${t.score.toFixed(0)})`).join("  ")}   chosen rounds: ${r.asked[6]} > ${r.asked[7]}`);
  p.result = r;
  // Why those two questions: the value of every question in each pool at the moment it was chosen.
  const at = (n) => L.scoreFromPicks(r.picks.slice(0, n));
  const show = (pool, n) => L.rankQuestions(pool, at(n)).sort((a, b) => b.value - a.value).map((x) => `${x.question.id} ${x.value.toFixed(2)}`).join("  ");
  console.log(`       taste pool: ${show(L.TASTE_POOL, 6)}`);
  console.log(`       sharp pool: ${show(L.SHARP_POOL.filter((q) => !q.coveredBy.some((l) => p.lanes.includes(l))), 7)}`);
}
console.log(`TARGET: all five in band. Got ${inBand} of ${profiles.length}.`);

// ---------- 6. The marquee ----------
console.log("\n=== 6. THE MARQUEE: bulbs still lit after each round ===");
console.log("  random answers:  " + litSum.map((n) => (n / N).toFixed(0)).join(" > "));
console.log("  Eddie profile:   " + profiles[0].result.lit.join(" > "));
console.log("  90s profile:     " + profiles[4].result.lit.join(" > "));
{
  // Simulated fans, not random clicking: how often does a dark bulb come back on, and does the count ever rise?
  const mRng = mulberry32(23); let runs = 0, withRelight = 0, rises = 0, winnerWentDark = 0;
  for (let s = 1; s <= LAST; s++) for (let t = 0; t < 60; t++) {
    const r = play(fanAnswer(s, 0.15, mRng)); runs++;
    if (r.relights > 0) withRelight++;
    if (r.lit.some((n, i) => i > 0 && n > r.lit[i - 1])) rises++;
  }
  console.log(`  simulated fans: a bulb comes back on in ${pct(withRelight, runs)} of quizzes; the count on screen rises in ${pct(rises, runs)}`);
}
console.log("TARGET: starts at " + LAST + ", never rises, ends at 1. A bulb coming back on should be rare.");

// ---------- 7. The readings ----------
console.log("\n=== 7. THE READINGS (run with the year fixed at 2026) ===");
for (const p of profiles) {
  const r = p.result; const season = r.top[0].season;
  const age = L.readAge(r.picks, season, 2026);
  const face = L.fourthFace(r.picks, r.scores);
  const next = L.nextEra(r.picks, r.scores);
  console.log(`  ${p.name.split(":")[0]}: S${season}, ${L.SEASONS[season].title}`);
  console.log(`       age ${age.guess} (${age.verdict}; Lorne alone says ${age.lorne.ageMin} to ${age.lorne.ageMax})`);
  console.log(`       left out: ${face ? `${face.name} (${face.reason === "answers" ? `in ${face.count} answers` : "on the season"})` : "nobody"}`);
  console.log(`       next: ${next ? `S${next.season}, ${L.SEASONS[next.season].title}. ${[next.here.length ? next.here.join(" and ") + " in the cast" : "", next.pairs.map((x) => `${x.from} > ${x.to}`).join("; ")].filter(Boolean).join(". ")}` : "none"}`);
}
// How far off is the age guess for a fan who fits Lorne's theory exactly, and one who does not?
{
  let holds = 0, total = 0, absErr = 0;
  const ageRng = mulberry32(11);
  for (let s = 1; s <= LAST; s++) for (let t = 0; t < 40; t++) {
    const trueAge = 2026 - (L.SEASONS[s].year - (14 + Math.floor(ageRng() * 5)));   // 14 to 18 that fall
    const r = play(fanAnswer(s, 0.1, ageRng));
    const age = L.readAge(r.picks, r.top[0].season, 2026);
    total++; if (age.verdict === "holds") holds++; absErr += Math.abs(age.guess - trueAge);
  }
  console.log(`  A fan who was in high school for their season: theory holds ${pct(holds, total)}, guess off by ${(absErr / total).toFixed(1)} years on average.`);
}
console.log("TARGET: Eddie's guess within 3 of 46, verdict 'stayed'. High-school fans off by under 3 years.");

// ---------- 8. Catalog ----------
const thin = [];
for (let s = 1; s <= LAST; s++) if (L.SKETCHES.filter((k) => k.season === s).length < 2) thin.push(s);
const laneThin = L.ASPECT_IDS.filter((id) => L.SKETCHES.filter((k) => k.aspects.includes(id)).length < 12);
console.log("\n=== 8. CATALOG ===");
console.log("Seasons with fewer than two sketches: " + (thin.join(", ") || "none") + "   Lanes with fewer than twelve: " + (laneThin.join(", ") || "none"));
console.log("TARGET: none and none");

// ---------- 9. Cast points ----------
console.log("\n=== 9. CAST PICK, points to the best season ===");
["Kenan Thompson", "Phil Hartman", "Will Forte", "Chris Farley", "Luke Null", "Grace Reiter"].forEach((n) => {
  const sc = L.scoreFromPicks([{ type: "multi-cast", value: [n] }]);
  const best = L.topSeasons(sc, 1)[0];
  console.log(`  ${n.padEnd(16)} ${String(L.seasonsFor(n).length).padStart(2)} seasons -> ${best.score.toFixed(1)} pts, first lands on S${best.season}`);
});
console.log("TARGET: every pick between about 3 and 15");

// ---------- 10. Easter eggs ----------
console.log("\n=== 10. EASTER EGGS ===");
{
  const eggProblems = [];
  CHARACTERS.forEach((c) => c.who.forEach((w) => { if (!L.ALL_CAST.includes(w)) eggProblems.push(`${w} (${c.keys[0]}) is not in the cast table`); }));
  NOT_CAST.forEach((n) => n.keys.forEach((k) => { const hit = L.ALL_CAST.find((name) => name.toLowerCase() === k); if (hit) eggProblems.push(`${hit} is called "never in the cast" but is in the table`); }));
  [...CHARACTERS, ...NOT_CAST].forEach((c) => c.keys.forEach((k) => {
    const want = c.line || `That is ${c.who.join(" and ")}.`;
    const got = findEgg(k);
    if (!got || got.line !== want) eggProblems.push(`"${k}" finds ${got ? `"${got.line}"` : "nothing"}`);
  }));
  // Type every cast name letter by letter, from the first name and from each later word.
  const tripped = new Set();
  L.ALL_CAST.forEach((name) => {
    const words = name.split(" ");
    words.forEach((_, i) => {
      const text = words.slice(i).join(" ");
      for (let n = 3; n <= text.length; n++) if (findEgg(text.slice(0, n))) tripped.add(text.slice(0, n).toLowerCase());
    });
  });
  const keys = [...CHARACTERS, ...NOT_CAST].reduce((n, c) => n + c.keys.length, 0);
  console.log(eggProblems.length ? eggProblems.map((p) => "  " + p).join("\n") : `  clean: ${CHARACTERS.length} characters, ${NOT_CAST.length} people who were never in the cast, ${keys} search words`);
  console.log(`  eggs tripped while typing a real cast name: ${tripped.size ? [...tripped].join(", ") : "none"}`);
  console.log('TARGET: clean, and nothing tripped except "pat" (Pat is a character, and Patrick Weathers is still in the results)');
}

