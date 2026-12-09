/* ============================================================
   SNL ORACLE: scoring, the question flow, and the readings.

   No React and no DOM in here, so the site (src/App.jsx) and the
   simulators (audit/sim.js) run exactly the same logic.

   The data lives in src/data/:
     seasons.js    one entry per season, plus the hot takes
     cast.js       who was on which seasons, and who does the same job in other decades
     questions.js  every question and every answer's weights
     sketches.js   the "watch this" catalog

   A quiz is a list of picks. The question for any round is worked
   out from the picks before it (nextQuestion), which is what makes
   the Back button free: drop the last pick and ask again.
   ============================================================ */
import { SEASONS, SEASON_NUMBERS } from "./data/seasons.js";
import { ALL_CAST, seasonsFor, castForSeason, KINDRED, MARQUEE, kindredOf } from "./data/cast.js";
import {
  ASPECTS,
  ASPECT_ROUND,
  CAST_ROUND,
  MONDAY_ROUND,
  MOMENT_ROUND,
  TASTE_POOL,
  SHARP_POOL,
  ALL_SCORING_QUESTIONS,
} from "./data/questions.js";
import { SKETCHES } from "./data/sketches.js";

export * from "./data/seasons.js";
export * from "./data/cast.js";
export * from "./data/questions.js";
export * from "./data/sketches.js";

export const FEEDBACK_URL = "https://tally.so/r/Gxqb6O";
export const SITE_DOMAIN = "studio8h.fan";
export const SITE_TITLE = "The SNL Oracle";

/* ============================================================
   THE FLOW: nine rounds.

     1  the Monday quote      dates the fan, scores nothing
     2  the lanes             pick three of eleven
     3  to 5                  one sub-question per lane, in the order picked
     6  the cast              up to three
     7  one taste question    whichever separates the front-runners most
     8  one sharp question    same rule, from a different pool
     9  the moment            trimmed to the seasons still in the running
   ============================================================ */
export const TOTAL_ROUNDS = 9;
const SUB_START = 2;
const CAST_ROUND_NUMBER = 5;

export const lanesOf = (picks) => picks.find((p) => p.type === "aspects")?.value || [];
export const castOf = (picks) => picks.find((p) => p.type === "multi-cast")?.value || [];
export const mondayOf = (picks) => picks.find((p) => p.qid === "monday")?.value || null;

// The one place a pick is built, so the site and the simulators agree on its shape.
export function makePick(question, value) {
  return {
    qid: question.id,
    type: question.type,
    value,
    negate: !!question.negate,
    noScore: !!question.noScore,
    lane: question.lane || null,
  };
}

export function nextQuestion(picks) {
  const round = picks.length;
  if (round === 0) return MONDAY_ROUND;
  if (round === 1) return ASPECT_ROUND;
  const lanes = lanesOf(picks);
  if (round >= SUB_START && round < CAST_ROUND_NUMBER) {
    const lane = lanes[round - SUB_START];
    const aspect = ASPECTS[lane];
    return aspect ? { ...aspect.subQuestion, type: "single", lane } : null;
  }
  if (round === CAST_ROUND_NUMBER) return CAST_ROUND;
  const scores = scoreFromPicks(picks);
  if (round === 6) return mostUseful(TASTE_POOL, scores);
  if (round === 7) {
    const open = SHARP_POOL.filter((q) => !q.coveredBy.some((lane) => lanes.includes(lane)));
    return mostUseful(open.length ? open : SHARP_POOL, scores);
  }
  if (round === 8) return trimToCandidates(MOMENT_ROUND, scores, { keep: 8, wildcards: 2 });
  return null;
}

/* ============================================================
   SCORING
   ============================================================ */

/* ------------------------------------------------------------
   CAST

   24 / sqrt(seasons on the show), capped at 15, keeps every pick
   inside a range where it matters without deciding the quiz alone:
   Kenan gives about 5 a season, Farley about 11, a one-season player 15.

   Then a ramp. Almost nobody's best work is their first year, so a
   performer's first season counts half and their second counts 80
   percent. Picking Hader should lean toward Stefon, not 2005.
   ------------------------------------------------------------ */
const CAST_PER_SEASON_CAP = 15;
const CAST_PER_SEASON_SCALE = 24;

export function castPerSeason(tenureLength) {
  if (tenureLength <= 0) return 0;
  return Math.min(CAST_PER_SEASON_CAP, CAST_PER_SEASON_SCALE / Math.sqrt(tenureLength));
}

// The exception: years the show started over. The original cast in 1975, and
// the rebuilt casts of 1985, 1986, and 1995, were the whole show from their
// first night. Nobody eased in behind anybody, so those debuts count in full.
const RESET_SEASONS = new Set([1, 11, 12, 21]);

function rampAt(index, tenureLength, firstSeason) {
  if (tenureLength <= 1 || RESET_SEASONS.has(firstSeason)) return 1;
  if (tenureLength === 2) return index === 0 ? 0.7 : 1;
  if (index === 0) return 0.5;
  if (index === 1) return 0.8;
  return 1;
}

// How established a performer was in a given season: 0 if they weren't on it.
export function presence(name, season) {
  const seasons = seasonsFor(name);
  const index = seasons.indexOf(season);
  return index === -1 ? 0 : rampAt(index, seasons.length, seasons[0]);
}

/* ------------------------------------------------------------
   SEASON GRAVITY

   The weight tables were written by hand, and famous seasons picked
   up more mentions than obscure ones. Left alone, a fan with taste
   spread across eras drifts to the famous seasons no matter what
   they like.

   So: add up every positive point each season could collect across
   the whole quiz, compare it to the median season, and shrink the
   heavy seasons by that ratio raised to GRAVITY_EXPONENT. Seasons at
   or below the median are left alone. Cast picks are not adjusted:
   picking Farley means the same thing however often his seasons are
   mentioned elsewhere.

   Raise the exponent toward 1 to flatten harder, lower it toward 0
   to switch this off.
   ------------------------------------------------------------ */
const GRAVITY_EXPONENT = 0.6;
const ASPECT_MULTIPLIER = 4;
const OPTION_MULTIPLIER = 5;

function totalAvailableWeight() {
  const total = {};
  SEASON_NUMBERS.forEach((s) => { total[s] = 0; });
  const add = (weights, multiplier) => {
    Object.entries(weights || {}).forEach(([s, v]) => {
      if (total[s] !== undefined) total[s] += v * multiplier;
    });
  };
  Object.values(ASPECTS).forEach((aspect) => add(aspect.weight, ASPECT_MULTIPLIER));
  ALL_SCORING_QUESTIONS.filter((q) => !q.negate).forEach((q) => {
    q.options.forEach((o) => add(o.weight, OPTION_MULTIPLIER));
  });
  return total;
}

export const GRAVITY_DIVISOR = (() => {
  const total = totalAvailableWeight();
  const values = Object.values(total).filter((v) => v > 0).sort((a, b) => a - b);
  const median = values.length
    ? values.length % 2
      ? values[(values.length - 1) / 2]
      : (values[values.length / 2 - 1] + values[values.length / 2]) / 2
    : 1;
  const divisor = {};
  SEASON_NUMBERS.forEach((s) => {
    const raw = total[s] > 0 ? Math.pow(total[s] / median, GRAVITY_EXPONENT) : 1;
    divisor[s] = Math.max(1, raw);
  });
  return divisor;
})();

export function scoreFromPicks(picks) {
  const scores = {};
  SEASON_NUMBERS.forEach((s) => { scores[s] = 0; });
  picks.forEach((p) => {
    if (p.type === "multi-cast") {
      p.value.forEach((name) => {
        const seasons = seasonsFor(name);
        const per = castPerSeason(seasons.length);
        seasons.forEach((s, i) => { scores[s] += per * rampAt(i, seasons.length, seasons[0]); });
      });
    } else if (p.type === "aspects") {
      p.value.forEach((id) => {
        Object.entries(ASPECTS[id]?.weight || {}).forEach(([s, v]) => {
          scores[s] += (v * ASPECT_MULTIPLIER) / GRAVITY_DIVISOR[s];
        });
      });
    } else if (p.type === "single" && !p.noScore) {
      const sign = p.negate ? -1 : 1;
      Object.entries(p.value?.weight || {}).forEach(([s, v]) => {
        if (scores[s] !== undefined) scores[s] += (v * OPTION_MULTIPLIER * sign) / GRAVITY_DIVISOR[s];
      });
    }
  });
  return scores;
}

export function topSeasons(scores, n = 3) {
  return Object.entries(scores)
    .map(([s, v]) => ({ season: parseInt(s, 10), score: v }))
    .sort((a, b) => b.score - a.score || a.season - b.season)
    .slice(0, n);
}

/* ============================================================
   CHOOSING THE NEXT QUESTION

   The old picker rotated through the pool on a hash of the answers,
   which meant rounds 6 to 9 were a shuffle. This one asks a direct
   question of every candidate question: if the fan's real season is
   A, they will answer one way; if it is B, another. How far apart
   would that leave A and B? Add that up over the front-runners,
   weighted by how likely each one is, and ask whichever question
   separates them most.
   ============================================================ */

// The front-runners and how much of the bet each one holds.
function candidates(scores, n = 6, temperature = 10) {
  const top = topSeasons(scores, n);
  const best = top[0].score;
  const raw = top.map((t) => Math.exp((t.score - best) / temperature));
  const sum = raw.reduce((a, b) => a + b, 0);
  return top.map((t, i) => ({ season: t.season, share: raw[i] / sum }));
}

function expectedSeparation(question, front) {
  const options = question.options;
  const sign = question.negate ? -1 : 1;
  // effect[a][b]: points season b gains, on average, when a fan of season a answers.
  const effect = {};
  front.forEach(({ season: a }) => {
    const mine = options.map((o) => (o.weight || {})[a] || 0);
    const target = question.negate ? Math.min(...mine) : Math.max(...mine);
    // A fan picks the answer that fits their season best. For a dealbreaker that
    // is any answer that leaves their season alone. If nothing in the question
    // speaks to their season at all, they are guessing.
    const guessing = !question.negate && target === 0;
    const likely = guessing ? options : options.filter((_, i) => mine[i] === target);
    effect[a] = {};
    front.forEach(({ season: b }) => {
      const mean = likely.reduce((sum, o) => sum + ((o.weight || {})[b] || 0), 0) / likely.length;
      effect[a][b] = (sign * mean * OPTION_MULTIPLIER) / GRAVITY_DIVISOR[b];
    });
  });
  let total = 0;
  for (let i = 0; i < front.length; i++) {
    for (let j = i + 1; j < front.length; j++) {
      const a = front[i];
      const b = front[j];
      const gapIfA = effect[a.season][a.season] - effect[a.season][b.season];
      const gapIfB = effect[b.season][b.season] - effect[b.season][a.season];
      total += a.share * b.share * (gapIfA + gapIfB);
    }
  }
  return total;
}

// Cut a long answer list down to the ones that matter for the seasons still in
// the running, plus a couple of wildcards so the screen is not a mirror of what
// the fan already said. Same answers in, same screen out.
function trimToCandidates(question, scores, { keep = 6, wildcards = 2 } = {}) {
  const options = question.options;
  if (question.negate || options.length <= keep + wildcards) return question;
  const alive = new Set(topSeasons(scores, 8).filter((t) => t.score > 0).map((t) => t.season));
  if (alive.size === 0) return question;
  const rated = options.map((option, index) => {
    let best = 0;
    Object.entries(option.weight || {}).forEach(([season, value]) => {
      if (alive.has(parseInt(season, 10))) best = Math.max(best, value);
    });
    return { option, index, best };
  });
  const relevant = rated
    .filter((x) => x.best > 0 && !x.option.always)
    .sort((a, b) => b.best - a.best || a.index - b.index)
    .slice(0, keep);
  if (relevant.length === 0) return question;
  const taken = new Set(relevant.map((x) => x.index));
  const rest = rated.filter((x) => !taken.has(x.index) && !x.option.always);
  const extras = [];
  const step = Math.max(1, Math.floor(rest.length / (wildcards + 1)));
  for (let i = 1; i <= wildcards && i * step < rest.length; i++) extras.push(rest[i * step]);
  const always = rated.filter((x) => x.option.always);
  const kept = [...relevant, ...extras, ...always].sort((a, b) => a.index - b.index).map((x) => x.option);
  return { ...question, options: kept };
}

// Every question in a pool with how far it would pull the front-runners apart.
// Exported so the simulator can show why a question was asked.
export function rankQuestions(pool, scores) {
  const front = candidates(scores).filter((c) => scores[c.season] > 0);
  return pool.map((question) => {
    // These lists are shown whole. A fan who is asked for the best Update desk
    // and cannot find Norm thinks the quiz forgot him. Only the moment round,
    // which has 58 answers, is ever cut down.
    const value = front.length >= 2 ? expectedSeparation(question, front) * (question.lift || 1) : 0;
    return { question, value };
  });
}

function mostUseful(pool, scores) {
  let best = null;
  rankQuestions(pool, scores).forEach((entry) => {
    if (!best || entry.value > best.value + 1e-9) best = entry;
  });
  return best ? best.question : null;
}

/* ============================================================
   THE MARQUEE: which seasons are still lit.

   The row of bulbs at the top of the site is the 52 seasons. A
   season stays lit while it is within reach of the leader, and the
   reach tightens as answers come in. Once a bulb goes out it stays
   out. Nothing is hidden from the fan except which bulb is which.
   ============================================================ */
// Indexed by how many scoring answers are in (lanes, three subs, cast, three more).
const REACH = [Infinity, 30, 28, 26, 24, 22, 18, 12, 0];

export function evidenceCount(picks) {
  return picks.filter((p) => !p.noScore).length;
}

// A bulb that has gone dark stays dark. The one exception: if the lead changes
// hands to a season that had already gone out, that single bulb comes back on.
// So the count on screen only ever falls, and the last bulb lit is the answer.
export function litSeasons(picks) {
  let lit = [...SEASON_NUMBERS];
  for (let n = 1; n <= picks.length; n++) {
    const soFar = picks.slice(0, n);
    const evidence = evidenceCount(soFar);
    if (evidence === 0) continue;
    const scores = scoreFromPicks(soFar);
    const leader = topSeasons(scores, 1)[0];
    const reach = REACH[Math.min(evidence, REACH.length - 1)];
    lit = lit.filter((s) => reach > 0 && scores[s] >= leader.score - reach);
    if (!lit.includes(leader.season)) lit.push(leader.season);
  }
  return lit.sort((x, y) => x - y);
}

/* ============================================================
   THE CAST ROUND'S FIRST ROW

   Nobody should scroll 176 faces to find Bill Hader. By round 6 the
   Oracle already has a decent idea of the era, so it puts the likely
   names first. The full list is still right below.
   ============================================================ */
const NOTABLE = (() => {
  const names = new Set(MARQUEE);
  KINDRED.forEach((group) => group.members.forEach((n) => names.add(n)));
  ALL_SCORING_QUESTIONS.forEach((q) => q.options.forEach((o) => (o.who || []).forEach((n) => names.add(n))));
  return names;
})();

export const isNotable = (name) => NOTABLE.has(name);

// Billing order: MARQUEE first, then anyone else the quiz knows by name, then
// the rest. Lower is more famous. The scale runs from 0 to about 20 for the
// marquee names so castHunch can lean on it directly.
function billing(name) {
  const marquee = MARQUEE.indexOf(name);
  if (marquee !== -1) return marquee / 6;
  const group = kindredOf(name);
  if (group) return 30 + group.members.indexOf(name);
  return NOTABLE.has(name) ? 60 : 80;
}

// A season's cast in the order a fan would want to read it: the people they
// picked, then the names everyone knows, then the rest.
export function seasonCast(season, first = []) {
  const lead = first.filter((name) => presence(name, season) > 0);
  const rest = castForSeason(season)
    .filter((name) => !lead.includes(name))
    .sort((a, b) =>
      billing(a) - billing(b) ||
      presence(b, season) - presence(a, season) ||
      a.localeCompare(b));
  return [...lead, ...rest];
}

// "2005–13", or "2021–now" for someone still in the cast.
export function tenureLabel(name) {
  const seasons = seasonsFor(name);
  if (seasons.length === 0) return "";
  const first = SEASONS[seasons[0]];
  const last = SEASONS[seasons[seasons.length - 1]];
  if (last.inProgress) return `${first.year}\u2013now`;
  return `${first.year}\u2013${String(last.end).slice(2)}`;
}

// How hard a name pulls on the hunch row. People pick stars as their
// non-negotiables far more often than bench players, so the top of the marquee
// counts about four times as much as someone the quiz never mentions.
function fame(name) {
  const marquee = MARQUEE.indexOf(name);
  if (marquee !== -1) return 0.5 + 1.5 * Math.exp(-marquee / FAME_FALLOFF);
  return NOTABLE.has(name) ? 0.45 : 0.3;
}
const FAME_FALLOFF = 25;

export function castHunch(picks, n = 9) {
  if (evidenceCount(picks) === 0) return [];
  const scores = scoreFromPicks(picks);
  const front = candidates(scores, 8, 12);
  const tally = {};
  front.forEach(({ season, share }) => {
    castForSeason(season).forEach((name) => {
      const weight = share * presence(name, season) * fame(name);
      tally[name] = (tally[name] || 0) + weight;
    });
  });
  return Object.entries(tally)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, n)
    .map(([name]) => name);
}

/* ============================================================
   THE READINGS: what the result page says beyond the season.
   ============================================================ */

export const LORNE_THEORY = {
  // Paraphrased, with only the phrase that matters quoted.
  lead: "Lorne Michaels on TODAY, February 2015: people call a cast the best because",
  quote: "that's when they were in high school.",
};

// Lorne's math: the fan was 14 to 18 while this season aired.
export function predictAge(season, year = new Date().getFullYear()) {
  const meta = SEASONS[season];
  if (!meta) return null;
  const low = year - (meta.end - 18);
  const high = year - (meta.year - 14);
  return { ageMin: Math.min(low, high), ageMax: Math.max(low, high) };
}

/* ------------------------------------------------------------
   THE AGE GUESS, AND WHETHER LORNE WAS RIGHT

   Lorne's theory gives one answer: your favorite cast is your high
   school cast. The Monday quote gives a second one that has nothing
   to do with taste: what the kids around you were saying.

   When the two agree, the theory holds and the guess is tight.
   When they don't, the fan either stayed with the show long after
   school or went back for a cast they were too young for. The
   Oracle trusts the hallway over the theory and says which it was.

   The old version could only do Lorne's math, which put a fan who
   loved the 2009 cast at 31 to 34 no matter when they were born.
   ------------------------------------------------------------ */
export function readAge(picks, season, year = new Date().getFullYear()) {
  const lorne = predictAge(season, year);
  if (!lorne) return null;
  const middle = (a, b) => Math.round((a + b) / 2);
  const quote = mondayOf(picks);
  if (!quote || quote.none || !quote.from) {
    return { guess: middle(lorne.ageMin, lorne.ageMax), verdict: "lorne-only", lorne };
  }
  // Assume the fan was 11 to 17 somewhere inside the quote's years. The first
  // audience skewed older, so the oldest bucket reaches up to college.
  const oldestThen = quote.oldest ? 22 : 17;
  const schoolMin = Math.max(13, year - (quote.to - 11));
  const schoolMax = Math.max(schoolMin, year - (quote.from - oldestThen));
  const school = { ageMin: schoolMin, ageMax: schoolMax };
  const quoteYear = Math.round((quote.from + quote.to) / 2);
  const base = { lorne, school, quote: quote.label, quoteYear, seasonYear: SEASONS[season].year };

  const low = Math.max(schoolMin, lorne.ageMin);
  const high = Math.min(schoolMax, lorne.ageMax);
  if (low <= high) return { ...base, guess: middle(low, high), verdict: "holds" };

  const lorneIsOlder = lorne.ageMin > schoolMax;
  const gap = lorneIsOlder ? lorne.ageMin - schoolMax : schoolMin - lorne.ageMax;
  // Two years apart is a rounding error, not a broken theory.
  if (gap <= 2) return { ...base, guess: lorneIsOlder ? schoolMax : schoolMin, verdict: "holds" };

  return {
    ...base,
    guess: middle(schoolMin, schoolMax),
    verdict: lorneIsOlder ? "went-back" : "stayed",
    yearsApart: Math.abs(SEASONS[season].year - quoteYear),
  };
}

/* ------------------------------------------------------------
   THE ONE YOU LEFT OUT

   Most answers are really about somebody: Stefon is Bill Hader,
   Debbie Downer is Rachel Dratch. Count who keeps turning up in a
   fan's answers without being one of their three picks. When
   nobody does, fall back to the best-established name on the
   winning season that they skipped.
   ------------------------------------------------------------ */
export function fourthFace(picks, scores = scoreFromPicks(picks)) {
  const top = topSeasons(scores, 3).map((t) => t.season);
  const winner = top[0];
  const picked = new Set(castOf(picks));
  const tally = {};
  picks.forEach((p) => {
    if (p.type !== "single" || p.negate || p.noScore) return;
    (p.value?.who || []).forEach((name) => {
      if (picked.has(name) || presence(name, winner) === 0) return;
      if (!tally[name]) tally[name] = { name, count: 0, labels: [] };
      tally[name].count += 1;
      tally[name].labels.push(p.value.label);
    });
  });
  // How much of this person's time on the show falls inside the fan's top three.
  const concentration = (name) => {
    const seasons = seasonsFor(name);
    const inside = top.reduce((sum, s) => sum + presence(name, s), 0);
    return inside / Math.max(3, seasons.length);
  };
  const rank = (a, b) =>
    b.count - a.count ||
    billing(a.name) - billing(b.name) ||
    presence(b.name, winner) - presence(a.name, winner) ||
    concentration(b.name) - concentration(a.name) ||
    a.name.localeCompare(b.name);
  const named = Object.values(tally).sort(rank);
  if (named.length > 0) return { ...named[0], reason: "answers" };

  const bench = castForSeason(winner)
    .filter((name) => !picked.has(name) && NOTABLE.has(name))
    .map((name) => ({ name, count: 0, labels: [] }))
    .sort(rank);
  if (bench.length === 0) return null;
  return { ...bench[0], reason: "season", everyTopSeason: top.every((s) => presence(bench[0].name, s) > 0) };
}

/* ------------------------------------------------------------
   WHERE TO GO NEXT

   A rewatch guide that only tells you your favorite season has told
   you nothing new. This finds a season at least eight years away
   from the winner where the same kinds of performers were doing the
   same jobs (KINDRED in cast.js), leaning toward seasons that are
   strong in the fan's three lanes.
   ------------------------------------------------------------ */
const NEXT_ERA_MIN_GAP = 8;

export function nextEra(picks, scores = scoreFromPicks(picks)) {
  const top = topSeasons(scores, 3).map((t) => t.season);
  const winner = top[0];
  const lanes = lanesOf(picks);
  const cast = castOf(picks);
  let best = null;
  SEASON_NUMBERS.forEach((s) => {
    if (Math.abs(s - winner) < NEXT_ERA_MIN_GAP || top.includes(s)) return;
    // A season still on the air is not a rewatch.
    if (SEASONS[s].inProgress) return;
    const used = new Set();
    const pairs = [];
    let hereValue = 0;
    cast.forEach((name) => {
      // The pick is in this cast. Worth more when the winning season left them out,
      // because then this is the only place the fan gets them.
      if (presence(name, s) >= 0.8) {
        hereValue += presence(name, winner) > 0 ? 2 : 3.2;
        return;
      }
      const group = kindredOf(name);
      if (!group) return;
      const heir = group.members.find((m) => m !== name && !cast.includes(m) && !used.has(m) && presence(m, s) >= 0.8);
      if (heir) {
        used.add(heir);
        // Each list runs from most to least recognizable, so an earlier name is a better hand-off.
        pairs.push({ from: name, to: heir, rank: Math.min(group.members.indexOf(heir), 5) });
      }
    });
    const laneFit = lanes.reduce((sum, id) => sum + (ASPECTS[id]?.weight?.[s] || 0), 0);
    const pairValue = pairs.reduce((sum, pair) => sum + 3 - 0.2 * pair.rank, 0);
    const value = pairValue + hereValue + laneFit * 0.5 + Math.max(0, scores[s]) * 0.02;
    if (!best || value > best.value + 1e-9) best = { season: s, pairs, laneFit, value };
  });
  if (!best) return null;
  // Picks who are in the cast that year, rookies included. They need no stand-in.
  const here = cast.filter((name) => presence(name, best.season) > 0);
  best.pairs = best.pairs.filter((pair) => !here.includes(pair.from));
  // The season is chosen on established heirs only. Once it is chosen, a pick that
  // still has nobody to look for can point at an heir in their first year there.
  const taken = new Set(best.pairs.map((pair) => pair.to));
  cast.forEach((name) => {
    if (here.includes(name) || best.pairs.some((pair) => pair.from === name)) return;
    const group = kindredOf(name);
    if (!group) return;
    const heir = group.members.find((m) => m !== name && !cast.includes(m) && !taken.has(m) && presence(m, best.season) > 0);
    if (!heir) return;
    taken.add(heir);
    best.pairs.push({ from: name, to: heir, rank: Math.min(group.members.indexOf(heir), 5) });
  });
  best.pairs.sort((x, y) => cast.indexOf(x.from) - cast.indexOf(y.from));
  const strongLanes = lanes.filter((id) => (ASPECTS[id]?.weight?.[best.season] || 0) >= 3);
  return { season: best.season, pairs: best.pairs, here, strongLanes };
}

/* ------------------------------------------------------------
   FRIEND COMPARE: for people who arrive on someone else's link.
   ------------------------------------------------------------ */
export function compareSeasons(mine, theirs) {
  const shared = castForSeason(mine).filter((name) => presence(name, theirs) > 0);
  return {
    apart: Math.abs(mine - theirs),
    shared,
    middle: Math.round((mine + theirs) / 2),
  };
}

/* ============================================================
   TYPES (the "You are" line)
   ============================================================ */
export const ARCHETYPES = {
  "cold-open": { name: "The Cold Open Lifer", line: "You're here for the cold open. The show is at its best when it's making sense of the week." },
  "update": { name: "The Update Loyalist", line: "The desk is the heart of the show. Everything else is appetizer." },
  "recurring": { name: "The Catchphrase Connoisseur", line: "You quote sketches verbatim. The recurring bit is the religion." },
  "host": { name: "The Host Whisperer", line: "A great host episode is event TV for you. The right guest unlocks something nothing else can." },
  "pretape": { name: "The Sunday Morning Rewatcher", line: "You want it polished, viral, and rewatchable. The pre-tape is the future." },
  "music": { name: "The Saturday Night DJ", line: "The musical guest is half the reason you're up. The band matters as much as the cast." },
  "ten-to-one": { name: "The 12:55 Citizen", line: "You're up for the weird stuff. The 10-to-1 is where the show takes its real risks." },
  "impressions": { name: "The Impression Scholar", line: "You can rank every Trebek, every Sinatra, and every Bieber in order." },
  "topical": { name: "The Newsroom Regular", line: "You watch SNL like the news. The political moment is the show's reason to exist." },
  "loose": { name: "The Live-Wire Patron", line: "You're here for the danger. The unrehearsed glance, the breaking laugh, the sketch that almost fell apart." },
  "commercial": { name: "The Fake Ad Collector", line: "The best joke of the night is often the one pretending to sell you something." },
};

// Which of the fan's three lanes did the most to win this season?
export function primaryAspectFor(picks, winningSeason) {
  const chosen = lanesOf(picks);
  if (chosen.length === 0) return null;
  if (!winningSeason) return chosen[0];
  const contribution = {};
  chosen.forEach((id) => {
    contribution[id] = (ASPECTS[id]?.weight?.[winningSeason] || 0) * ASPECT_MULTIPLIER;
  });
  picks.forEach((p) => {
    if (p.type !== "single" || !p.lane || contribution[p.lane] === undefined) return;
    contribution[p.lane] += (p.value?.weight?.[winningSeason] || 0) * OPTION_MULTIPLIER;
  });
  // Ties fall back to the order the fan picked.
  let best = chosen[0];
  chosen.forEach((id) => { if (contribution[id] > contribution[best]) best = id; });
  return best;
}

export function archetypeFromPicks(picks, winningSeason = null) {
  const id = primaryAspectFor(picks, winningSeason);
  if (!id) return { name: "The Devotee", line: "You love what you love. SNL is in your bones." };
  return ARCHETYPES[id] || ARCHETYPES.recurring;
}

/* ============================================================
   RESULT PAGE HELPERS
   ============================================================ */

// Which answers handed this season the most points? Dealbreakers are skipped:
// the thing you'd skip is not why you won.
export function topContributingAnswers(picks, season, n = 2) {
  const scored = [];
  picks.forEach((p) => {
    if (p.type !== "single" || p.negate || p.noScore) return;
    const value = (p.value?.weight || {})[season] || 0;
    if (value > 0) scored.push({ label: p.value.label, value });
  });
  return [...new Set(scored.sort((a, b) => b.value - a.value).map((x) => x.label))].slice(0, n);
}

// Cast picks who were not on this season.
// What a runner-up would cost the fan: cast picks who are in the winning season
// and missing from this one.
export function tradeOffsFor(season, picks, winner) {
  return castOf(picks).filter((name) => presence(name, winner) > 0 && presence(name, season) === 0);
}

export function pickSketches(season, lanes = [], n = 3) {
  return SKETCHES
    .map((s, index) => ({ ...s, index, overlap: s.aspects.filter((a) => lanes.includes(a)).length }))
    .filter((s) => s.season === season)
    .sort((a, b) => b.overlap - a.overlap || (a.tier === b.tier ? a.index - b.index : a.tier === "iconic" ? -1 : 1))
    .slice(0, n);
}

export function sketchYouTubeUrl(sketch) {
  // A quoted phrase plus the year gets YouTube to surface the sketch instead of
  // random uploads, but only when the title is the sketch's real name. A title
  // with a colon or a parenthetical is our own shorthand, so it searches
  // unquoted. `query` overrides both.
  const year = SEASONS[sketch.season]?.year || "";
  let term;
  if (sketch.query) term = sketch.query;
  else if (/[:()]/.test(sketch.title)) term = sketch.title.replace(/[():]/g, " ").replace(/\s+/g, " ").trim();
  else term = `"${sketch.title}"`;
  const q = sketch.query ? `SNL ${term}` : `Saturday Night Live ${term} ${year}`.trim();
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
}

export const youtubeLink = (season) => {
  const meta = SEASONS[season];
  const years = meta ? `${meta.year}-${meta.end}` : `season ${season}`;
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(`Saturday Night Live ${years} best sketches`)}`;
};

export const peacockLink = (season) =>
  `https://www.peacocktv.com/watch-online/tv/saturday-night-live/8885992813767211112/seasons/${season}`;

// "2006–07"
export const seasonYears = (season) => {
  const meta = SEASONS[season];
  return meta ? `${meta.year}–${String(meta.end).slice(2)}` : "";
};

// The browser tab's name for a season's own page, and for a finished result.
export const seasonPageTitle = (season) => (
  SEASONS[season] ? `Season ${season}, ${seasonYears(season)}: ${SEASONS[season].title}. ${SITE_TITLE}` : SITE_TITLE
);

// Sanity check for anyone editing the tables: every name the data mentions
// must be a real entry in the cast table. Used by audit/sim.js.
export function dataProblems() {
  const problems = [];
  const known = new Set(ALL_CAST);
  ALL_SCORING_QUESTIONS.forEach((q) => q.options.forEach((o) => {
    (o.who || []).forEach((n) => { if (!known.has(n)) problems.push(`${q.id}: "${o.label}" names ${n}, who is not in the cast table`); });
    Object.keys(o.weight || {}).forEach((s) => { if (!SEASONS[s]) problems.push(`${q.id}: "${o.label}" weights season ${s}, which does not exist`); });
  }));
  KINDRED.forEach((g) => g.members.forEach((n) => { if (!known.has(n)) problems.push(`kindred ${g.id}: ${n} is not in the cast table`); }));
  SKETCHES.forEach((s) => {
    if (!SEASONS[s.season]) problems.push(`sketch "${s.title}" is filed under season ${s.season}`);
    s.aspects.forEach((a) => { if (!ASPECTS[a]) problems.push(`sketch "${s.title}" uses unknown lane ${a}`); });
  });
  SEASON_NUMBERS.forEach((s) => {
    if (SKETCHES.filter((k) => k.season === s).length < 2) problems.push(`season ${s} has fewer than two sketches`);
    if (!MOMENT_ROUND.options.some((o) => (o.weight || {})[s])) problems.push(`season ${s} has no moment`);
  });
  MONDAY_ROUND.options.forEach((o) => { if (!o.none && !(o.from && o.to)) problems.push(`monday: "${o.label}" has no years`); });
  return problems;
}
