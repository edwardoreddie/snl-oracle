import { useEffect, useMemo, useRef, useState } from "react";
import {
  ASPECTS,
  HOT_TAKES,
  LORNE_THEORY,
  SEASONS,
  SEASON_NUMBERS,
  archetypeFromPicks,
  castOf,
  compareSeasons,
  fourthFace,
  lanesOf,
  nextEra,
  peacockLink,
  pickSketches,
  primaryAspectFor,
  readAge,
  scoreFromPicks,
  seasonCast,
  seasonYears,
  seasonsFor,
  sketchYouTubeUrl,
  topContributingAnswers,
  topSeasons,
  tradeOffsFor,
  youtubeLink,
} from "../logic.js";
import { initials } from "../lib/photos.js";
import { resultPath, setResultAddress, shareOrigin } from "../lib/address.js";
import { PREVIEW } from "../lib/preview.js";
import { FIVE_TIMERS, GOODNIGHTS } from "../data/eggs.js";
import { generateShareImage, shareAlt, SHARE_FORMATS } from "../lib/share.js";

/* ============================================================
   THE RESULT PAGE, top to bottom:
     the season
     three things the fan did not tell the Oracle
       1 their age, and whether Lorne's theory holds for them
       2 the cast member they left out
       3 the season to watch next
     share
     why this season, what to watch tonight, the runners-up
   ============================================================ */

const TIP_URL = "https://ko-fi.com/snloracle";

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);
const quoteLabel = (label) => `“${label}”`;
const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six"];
const numberWord = (n) => NUMBER_WORDS[n] || String(n);

function joinWithAnd(list) {
  if (!list || list.length === 0) return "";
  if (list.length === 1) return list[0];
  if (list.length === 2) return `${list[0]} and ${list[1]}`;
  return `${list.slice(0, -1).join(", ")}, and ${list[list.length - 1]}`;
}

function firstSentence(text) {
  if (!text) return "";
  const cut = text.indexOf(". ");
  return cut === -1 ? text.replace(/\.$/, "") : text.slice(0, cut);
}

// How each lane reads in the middle of a sentence.
const LANE_PHRASE = {
  "cold-open": "cold opens",
  "update": "Weekend Update",
  "recurring": "recurring characters",
  "host": "host-driven sketches",
  "pretape": "pre-tapes",
  "music": "musical guests",
  "ten-to-one": "the 10-to-1",
  "impressions": "celebrity impressions",
  "topical": "politics",
  "loose": "live-wire chaos",
  "commercial": "fake ads",
};

function MiniFace({ name, photo, on = false, large = false }) {
  return (
    <span className={`mini-face${on ? " is-on" : ""}${large ? " is-large" : ""}`} title={name}>
      {photo ? <img src={photo} alt="" /> : initials(name)}
    </span>
  );
}

// Where a sketch would sit in the running order, from the lanes it belongs to.
const SLOTS = [
  ["cold-open", "Cold open"],
  ["update", "Weekend Update"],
  ["ten-to-one", "Ten to one"],
  ["commercial", "Commercial"],
  ["pretape", "Pre-tape"],
  ["music", "Music"],
  ["impressions", "Impression"],
  ["topical", "Politics"],
  ["host", "Host sketch"],
  ["recurring", "Recurring sketch"],
  ["loose", "Live sketch"],
];
const slotFor = (sketch) => (SLOTS.find(([lane]) => sketch.aspects.includes(lane)) || [null, "Sketch"])[1];

// Sketches to look up, as bars: the slot, then the title. Each one opens a YouTube search.
function SketchBars({ sketches }) {
  if (sketches.length === 0) return null;
  return (
    <div className="bars">
      {sketches.map((s) => (
        <a key={`${s.season}-${s.title}`} className="bar" href={sketchYouTubeUrl(s)} target="_blank" rel="noreferrer">
          <span className="bar-slot">{slotFor(s)}</span>
          <span className="bar-title">{s.title}</span>
        </a>
      ))}
    </div>
  );
}

/* ---------- 1. The age guess ---------- */

function ageVerdict(age, season) {
  const meta = SEASONS[season];
  switch (age.verdict) {
    case "holds":
      return {
        head: "Lorne was right about you",
        text: "Lorne says your favorite cast is the one from high school. For you, the math checks out.",
      };
    case "stayed":
      return {
        head: "You broke Lorne's theory",
        text: `Lorne says your favorite cast is the one from high school. Yours isn't. Your Monday quote puts you in school around ${age.quoteYear}, and your season aired about ${age.yearsApart} years later. You stayed, and the show got better.`,
      };
    case "went-back":
      return {
        head: "You broke Lorne's theory",
        text: `Lorne says your favorite cast is the one from high school. Yours aired about ${age.yearsApart} years before you got there. You went back for it.`,
      };
    default:
      return {
        head: "Lorne's math",
        text: `By Lorne's math, S${season} fans were in high school in ${meta.year} and ${meta.end}. With no Monday quote to check it against, that is all the Oracle has.`,
      };
  }
}

const AGE_REPLIES = {
  dead: "The Oracle accepts tips.",
  close: "Close counts. It was working from a catchphrase.",
  off: "Then the Oracle missed, and you are harder to read than most. That counts for more.",
};

function AgeReading({ age, season, reply, onReply }) {
  const verdict = ageVerdict(age, season);
  return (
    <div className="reading">
      <p className="reading-number">{age.guess}</p>
      <h3 className="reading-head">That is its guess at your age, give or take three.</h3>
      <p className="reading-text"><strong>{verdict.head}.</strong> {verdict.text}</p>
      <p className="reading-source">{LORNE_THEORY.lead} “{LORNE_THEORY.quote}”</p>
      <div className="reading-ask">
        {reply ? (
          <p className="reading-reply">
            {AGE_REPLIES[reply]}{" "}
            {reply === "dead" && <a href={TIP_URL} target="_blank" rel="noreferrer">Tip the Oracle.</a>}
          </p>
        ) : (
          <>
            <p>How close?</p>
            <div className="reading-ask-row">
              <button type="button" className="btn" onClick={() => onReply("dead")}>Dead on</button>
              <button type="button" className="btn" onClick={() => onReply("close")}>Close</button>
              <button type="button" className="btn" onClick={() => onReply("off")}>Not close</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ---------- 2. The one you left out ---------- */

// The heading already says who. This says why the Oracle noticed.
function leftOutText(face, winner) {
  const labels = [...new Set(face.labels)];
  if (face.reason === "answers" && labels.length >= 2) {
    return `${face.name} is in ${numberWord(labels.length)} of your answers: ${joinWithAnd(labels.map(quoteLabel))}.`;
  }
  if (face.reason === "answers") {
    return `There is no ${quoteLabel(labels[0])} without ${face.name}.`;
  }
  return face.everyTopSeason
    ? `${face.name} was there for all three of your top seasons.`
    : `${face.name} was right there in S${winner}.`;
}

function LeftOutReading({ face, winner, photos }) {
  return (
    <div className="reading">
      <div className="reading-person">
        <MiniFace name={face.name} photo={photos[face.name]} large />
        <h3 className="reading-head is-big">You left out {face.name}.</h3>
      </div>
      <p className="reading-text">{leftOutText(face, winner)}</p>
    </div>
  );
}

/* ---------- 3. Where to go next ---------- */

function NextReading({ next, lanes }) {
  const meta = SEASONS[next.season];
  const sketches = pickSketches(next.season, lanes, 2);
  const strong = next.strongLanes.map((id) => LANE_PHRASE[id]).filter(Boolean);
  const here = next.here || [];
  return (
    <div className="reading">
      <h3 className="reading-head is-big">Next, watch Season {next.season}.</h3>
      <p className="reading-text">
        {seasonYears(next.season)}. {capitalize(meta.title)}.
        {here.length > 0 ? ` ${joinWithAnd(here)} ${here.length === 1 ? "is" : "are"} in the cast.` : ""}
        {next.pairs.length === 0 && here.length === 0 && strong.length === 0 ? " Different cast, different decade, and it still fits what you picked." : ""}
        {strong.length > 0 ? ` It is a strong year for ${joinWithAnd(strong)}.` : ""}
      </p>
      {next.pairs.length > 0 && (
        <ul className="reading-pairs">
          {next.pairs.map((pair) => <li key={pair.from}>If you love {pair.from}, look for {pair.to}.</li>)}
        </ul>
      )}
      <SketchBars sketches={sketches} />
      <div className="button-col">
        <a className="btn is-wide" href={peacockLink(next.season)} target="_blank" rel="noreferrer">Season {next.season} on Peacock</a>
      </div>
    </div>
  );
}

/* ---------- Friend compare ---------- */

function FriendCompare({ mine, theirs }) {
  const { apart, shared, middle } = compareSeasons(mine, theirs);
  let line;
  if (apart === 0) line = `You both landed on S${mine}. Same couch.`;
  else line = `You landed on S${mine}. Your friend landed on S${theirs}. That is ${apart} ${apart === 1 ? "season" : "seasons"} apart.`;
  const notable = shared.slice(0, 4);
  let overlap = "";
  if (apart > 0 && shared.length === 0) overlap = " Nobody was on both casts.";
  else if (apart > 0) overlap = ` ${joinWithAnd(notable)}${shared.length > notable.length ? ", and others," : ""} ${shared.length === 1 ? "was" : "were"} on both casts.`;
  return (
    <section className="block">
      <h2 className="block-head">You and your friend</h2>
      <p className="block-text">
        {line}{overlap}
        {apart > 3 ? ` Meet in the middle: S${middle}, ${SEASONS[middle].title}.` : ""}
      </p>
    </section>
  );
}

/* ---------- Why, and the runners-up ---------- */

// One line explaining a runner-up. `used` collects every answer already quoted,
// so no label is printed twice and the two runners-up never say the same thing.
function describeRunnerUp(picks, winner, other, used) {
  const missing = tradeOffsFor(other.season, picks, winner.season);
  if (missing.length > 0) {
    return `S${other.season} came close, but ${joinWithAnd(missing)} ${missing.length === 1 ? "wasn't" : "weren't"} there.`;
  }
  const gap = (winner.score - other.score) / Math.max(winner.score, 1);
  if (gap < 0.02) return `S${other.season} is a coin flip with this one.`;
  const own = topContributingAnswers(picks, other.season, 4).find((label) => !used.has(label));
  if (own) {
    used.add(own);
    return `S${other.season} came close on ${quoteLabel(own)}.`;
  }
  const mine = firstSentence(SEASONS[winner.season]?.tag);
  const theirs = firstSentence(SEASONS[other.season]?.tag);
  if (theirs && theirs !== mine) return `S${other.season} scored almost the same. The difference is the year itself: ${theirs}.`;
  return `S${other.season} is a coin flip with this one.`;
}

function whyLine(picks, winner) {
  const onSeason = castOf(picks).filter((name) => seasonsFor(name).includes(winner.season));
  const answers = topContributingAnswers(picks, winner.season, 2);
  const noun = answers.length === 1 ? "your answer" : "your answers";
  if (onSeason.length > 0 && answers.length > 0) {
    return `S${winner.season} is where ${joinWithAnd(onSeason)} ${onSeason.length === 1 ? "shares" : "share"} a cast with ${noun}: ${joinWithAnd(answers.map(quoteLabel))}.`;
  }
  if (answers.length > 0) return `S${winner.season} is the season that best matches ${noun}: ${joinWithAnd(answers.map(quoteLabel))}.`;
  if (onSeason.length > 0) return `S${winner.season} is the season ${joinWithAnd(onSeason)} ${onSeason.length === 1 ? "was" : "were"} on.`;
  return `S${winner.season} is the closest fit for what you picked.`;
}

// When every cast pick lost to the rest of the answers, say so. The fan called
// those people non-negotiable, and the next-season card is where they turn up.
function outvotedLine(picks, winner) {
  const cast = castOf(picks);
  if (cast.length === 0) return "";
  if (cast.some((name) => seasonsFor(name).includes(winner.season))) return "";
  const one = cast.length === 1;
  return `${joinWithAnd(cast)} ${one ? "is" : "are"} not in this cast. Your other answers outvoted ${one ? "that pick" : "those picks"}.`;
}

/* ---------- The Ko-fi tip button ----------
   It used to load the moment the result appeared and sit on top of it.
   Now it waits until the fan has scrolled past the readings. */
function useKofi(enabled) {
  useEffect(() => {
    if (!enabled || typeof window === "undefined") return undefined;
    const SCRIPT_ID = "kofi-overlay-script";
    const draw = () => {
      if (!window.kofiWidgetOverlay || typeof window.kofiWidgetOverlay.draw !== "function") return;
      try {
        window.kofiWidgetOverlay.draw("snloracle", {
          type: "floating-chat",
          "floating-chat.donateButton.text": "Tip the Oracle",
          "floating-chat.donateButton.background-color": "#ffc847",
          "floating-chat.donateButton.text-color": "#0a0710",
        });
      } catch (e) { /* already drawn */ }
    };
    let script = document.getElementById(SCRIPT_ID);
    if (script) draw();
    else {
      script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.src = "https://storage.ko-fi.com/cdn/scripts/overlay-widget.js";
      script.async = true;
      script.onload = draw;
      document.body.appendChild(script);
    }
    return () => {
      document
        .querySelectorAll('[id^="kofi-widget-overlay"], [id^="kofi-button"], [id^="floating-chat"], #kofi-widget-overlay')
        .forEach((el) => el.remove());
    };
  }, [enabled]);
}

/* ============================================================ */

export function Results({ picks, photos, friend, fiveTimer = false, onReset }) {
  const scores = useMemo(() => scoreFromPicks(picks), [picks]);
  const top = useMemo(() => topSeasons(scores, 3), [scores]);
  const winner = top[0];
  const season = winner.season;
  const meta = SEASONS[season];
  const lanes = lanesOf(picks);
  const castPicks = castOf(picks);
  const archetype = archetypeFromPicks(picks, season);
  const age = useMemo(() => readAge(picks, season), [picks, season]);
  const face = useMemo(() => fourthFace(picks, scores), [picks, scores]);
  const next = useMemo(() => nextEra(picks, scores), [picks, scores]);
  const runnerUpLines = useMemo(() => {
    const used = new Set(topContributingAnswers(picks, season, 2));
    return top.slice(1).map((t) => describeRunnerUp(picks, winner, t, used));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [picks]);

  const [ageReply, setAgeReply] = useState(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState(null);
  const [error, setError] = useState(null);

  // The tip button appears once the share row scrolls into view.
  const shareRef = useRef(null);
  const [pastReadings, setPastReadings] = useState(false);
  useEffect(() => {
    const el = shareRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) setPastReadings(true);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useKofi(pastReadings && !PREVIEW);

  // Confidence: how clearly does the winner lead?
  const runnerUp = top[1] || null;
  const gap = runnerUp ? (winner.score - runnerUp.score) / Math.max(winner.score, 1) : 1;
  const confidence = gap > 0.35
    ? "Not close. This is your season."
    : gap > 0.15
      ? `Clear winner. S${runnerUp.season} was in the running.`
      : `Close call with S${runnerUp.season}. Both are yours.`;

  // The share link carries the season and the type, nothing else.
  const typeId = primaryAspectFor(picks, season);
  const resultUrl = `${shareOrigin()}${resultPath(season, typeId)}`;
  useEffect(() => {
    setResultAddress(season, typeId);
  }, [season, typeId]);

  // The caption has to stand on its own too: some apps keep it and drop the picture.
  const caption = [
    `My peak SNL season is Season ${season} (${seasonYears(season)}), ${meta.title}. The SNL Oracle picked it out of all ${SEASON_NUMBERS.length} in nine questions.`,
    HOT_TAKES[season] ? `\nIt says: "${HOT_TAKES[season]}"\n` : "",
    ageReply === "dead" ? "It also guessed my age on the first try." : "",
    `It calls me ${archetype.name}. Which season is yours? ${resultUrl}`,
  ].filter(Boolean).join("\n");

  // The picture is drawn once the share card is on screen, so the fan sees
  // what they are about to send, and the share sheet opens without a wait.
  const [shape, setShape] = useState("post");
  const [images, setImages] = useState({});
  const image = images[shape] || null;
  const typeName = archetype.name;
  useEffect(() => {
    if (!pastReadings || images[shape]) return undefined;
    let live = true;
    generateShareImage(season, archetype, shape)
      .then((dataUrl) => { if (live && dataUrl) setImages((all) => ({ ...all, [shape]: dataUrl })); })
      .catch(() => { /* the buttons try again and say so if it fails */ });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pastReadings, shape, season, typeName]);

  const filename = `snl-oracle-s${season}-${shape}.png`;
  const download = (dataUrl) => {
    const link = document.createElement("a");
    link.download = filename;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  const flash = (message) => {
    setNote(message);
    window.setTimeout(() => setNote(null), 5000);
  };
  const withImage = async (use) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const dataUrl = image || await generateShareImage(season, archetype, shape);
      if (!dataUrl) throw new Error("The image did not render. Try again.");
      await use(dataUrl);
    } catch (e) {
      setError(e?.message || "The image did not render. Try again.");
    }
    setBusy(false);
  };
  const copyCaption = async () => {
    try {
      await navigator.clipboard.writeText(caption);
      return true;
    } catch (e) { return false; }
  };
  const handleShare = () => withImage(async (dataUrl) => {
    // Phones: the native share sheet, with the image and the caption.
    if (typeof navigator !== "undefined" && navigator.canShare) {
      try {
        const blob = await (await fetch(dataUrl)).blob();
        const file = new File([blob], filename, { type: "image/png" });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], text: caption, title: "My peak SNL season" });
          return;
        }
      } catch (e) {
        if (e?.name === "AbortError") return;
      }
    }
    // Everything else: save the image and put the caption on the clipboard.
    download(dataUrl);
    flash((await copyCaption()) ? "Image saved and caption copied. Paste it wherever you post." : "Image saved.");
  });
  const handleSave = () => withImage(async (dataUrl) => { download(dataUrl); flash("Image saved."); });
  const handleCopy = async () => flash((await copyCaption()) ? "Caption copied." : "Copy did not work in this browser.");

  const cast = seasonCast(season, castPicks);
  const shown = cast.slice(0, 6);
  const named = cast.slice(0, 9);
  const tonight = pickSketches(season, lanes, 3);
  const outvoted = outvotedLine(picks, winner);
  let cardNumber = 0;

  return (
    <div className="result">
      <article className="card is-hero">
        <h2 className="hero-head">
          <span className="hero-lead">Your peak season</span>
          <span className="hero-number">S{season}</span>
        </h2>
        <p className="hero-years">{seasonYears(season)}. {capitalize(meta.title)}.</p>
        {meta.inProgress && <p className="hero-note">Still on the air, so this one can change.</p>}
        <div className="hero-cast">
          {shown.map((name) => <MiniFace key={name} name={name} photo={photos[name]} on={castPicks.includes(name)} />)}
        </div>
        <p className="hero-castline">
          {named.join(", ")}{cast.length > named.length ? `, and ${cast.length - named.length} more` : ""}.
        </p>
        <p className="hero-type"><strong>You are {archetype.name}.</strong> {archetype.line}</p>
        <p className="hero-confidence">{confidence}</p>
        {fiveTimer && <p className="hero-egg">{FIVE_TIMERS}</p>}
        <p className="card-foot">
          <span>{GOODNIGHTS.slot}, {GOODNIGHTS.time}</span>
          <span>The SNL Oracle</span>
        </p>
      </article>

      {friend && <FriendCompare mine={season} theirs={friend.season} />}

      <section className="block">
        <h2 className="block-head">Three things you didn't tell it</h2>
        {age && <AgeReading age={age} season={season} reply={ageReply} onReply={setAgeReply} />}
        {face && <LeftOutReading face={face} winner={season} photos={photos} />}
        {next && <NextReading next={next} lanes={lanes} />}
      </section>

      <section className="block" ref={shareRef}>
        <article className="card is-reply">
          <h2 className="prompt">Show somebody.</h2>
          <p className="reply-text">Pick a shape. The caption comes with it.</p>
          <div className="shapes" role="group" aria-label="Shape of the image">
            {["post", "story"].map((id) => (
              <button key={id} type="button" className={`shape${shape === id ? " is-on" : ""}`} aria-pressed={shape === id} onClick={() => setShape(id)}>
                {SHARE_FORMATS[id].label}
              </button>
            ))}
          </div>
          <div className={`share-frame is-${shape}`}>
            {image
              ? <img src={image} alt={shareAlt(season, archetype)} width={SHARE_FORMATS[shape].width} height={SHARE_FORMATS[shape].height} />
              : <p className="share-wait">Making the image</p>}
          </div>
          {PREVIEW ? (
            <p className="reply-text">This is a preview. Sharing and saving are switched off here, and so are cast photos and the tip button. They work on the real site.</p>
          ) : (
            <div className="button-col">
              <button type="button" className="btn is-wide" onClick={handleShare} disabled={busy}>{busy ? "Making the image" : "Share my result"}</button>
              <button type="button" className="btn is-second is-wide" onClick={handleSave} disabled={busy}>Save the image</button>
              <button type="button" className="btn is-second is-wide" onClick={handleCopy}>Copy the caption</button>
            </div>
          )}
          {note && <p className="note" role="status">{note}</p>}
          {error && <p className="note is-error" role="alert">{error}</p>}
        </article>
      </section>

      <section className="field">
        <h2 className="block-head">Why Season {season}</h2>
        <p className="block-text">{whyLine(picks, winner)}</p>
        {outvoted && <p className="block-text">{outvoted}</p>}
        <p className="block-text is-dim">{meta.tag}</p>
        <h2 className="giant">Tonight</h2>
        <SketchBars sketches={tonight} />
        <div className="button-col">
          <a className="btn is-wide" href={peacockLink(season)} target="_blank" rel="noreferrer">Season {season} on Peacock</a>
          <a className="btn is-second is-wide" href={youtubeLink(season)} target="_blank" rel="noreferrer">Best of {seasonYears(season)} on YouTube</a>
        </div>
      </section>

      <section className="block">
        <h2 className="block-head">Runners-up</h2>
        {top.slice(1).map((t, i) => (
          <div className="runner" key={t.season}>
            <h3 className="runner-name">Season {t.season}, {seasonYears(t.season)}</h3>
            <p className="runner-text">{capitalize(SEASONS[t.season].title)}. {runnerUpLines[i]}</p>
            <p className="runner-links">
              <a className="text-link" href={peacockLink(t.season)} target="_blank" rel="noreferrer">Peacock</a>
              <a className="text-link" href={youtubeLink(t.season)} target="_blank" rel="noreferrer">YouTube</a>
            </p>
          </div>
        ))}
      </section>

      <details className="answers">
        <summary>Your nine answers</summary>
        <ol>
          {picks.map((p, i) => {
            let answer;
            if (p.type === "aspects") answer = p.value.map((id) => ASPECTS[id]?.label).filter(Boolean).join(", ");
            else if (p.type === "multi-cast") answer = p.value.join(", ");
            else answer = p.value.label;
            return <li key={i}>{answer}</li>;
          })}
        </ol>
      </details>

      <div className="closing">
        <button type="button" className="btn is-amber is-wide" onClick={onReset}>Run it back</button>
        <a className="btn is-wide" href={TIP_URL} target="_blank" rel="noreferrer">Tip the Oracle</a>
      </div>
    </div>
  );
}

export function FriendResult({ friend, onStart }) {
  const meta = SEASONS[friend.season];
  return (
    <div className="friend">
      <article className="card is-hero">
        <h2 className="hero-head">
          <span className="hero-lead">A friend's peak season</span>
          <span className="hero-number">S{friend.season}</span>
        </h2>
        <p className="hero-years">{seasonYears(friend.season)}. {capitalize(meta.title)}.</p>
        {friend.type && <p className="hero-type"><strong>They are {friend.type.name}.</strong></p>}
        <p className="friend-text">Take it yourself and the Oracle will tell you how far apart you two are.</p>
        <div className="button-col">
          <button type="button" className="btn is-wide" onClick={onStart}>Find yours</button>
        </div>
      </article>
    </div>
  );
}
