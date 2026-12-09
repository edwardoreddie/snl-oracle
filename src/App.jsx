import { useEffect, useMemo, useState } from "react";
import {
  ALL_CAST,
  ARCHETYPES,
  ASPECTS,
  SEASONS,
  SEASON_NUMBERS,
  TOTAL_ROUNDS,
  litSeasons,
  makePick,
  nextQuestion,
  scoreFromPicks,
  topSeasons,
} from "./logic.js";
import { useWikipediaPhotos } from "./lib/photos.js";
import { setAddress } from "./lib/address.js";
import { PREVIEW } from "./lib/preview.js";
import { isShowtime } from "./data/eggs.js";
import { Footer, Marquee } from "./components/Marquee.jsx";
import { CastRound, LanesRound, SingleRound } from "./components/Rounds.jsx";
import { FriendResult, Results } from "./components/Results.jsx";

/* ============================================================
   THE SNL ORACLE

   This file is the flow and nothing else. The quiz is a list of
   picks. The question on screen is whatever logic.js says comes
   after those picks, so Back is just "drop the last pick."

   Answers are kept in the browser tab's session storage, so a
   refresh in the middle of the quiz, or on the result, puts the fan
   back where they were.
   ============================================================ */

const PICKS_KEY = "snl-oracle-picks-v2";
const FRIEND_KEY = "snl-oracle-friend-v2";

const storage = {
  get(key) {
    try { return JSON.parse(window.sessionStorage.getItem(key) || "null"); } catch (e) { return null; }
  },
  set(key, value) {
    try { window.sessionStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode */ }
  },
  clear(key) {
    try { window.sessionStorage.removeItem(key); } catch (e) { /* private mode */ }
  },
};

// Stored as plain labels and names. Rebuilt by replaying the quiz, so a stored
// answer that no longer exists after a data change simply ends the replay there.
function restorePicks() {
  const saved = storage.get(PICKS_KEY);
  if (!Array.isArray(saved)) return [];
  const picks = [];
  for (const entry of saved) {
    const question = nextQuestion(picks);
    if (!question) break;
    let value = null;
    if (question.type === "single") value = question.options.find((o) => o.label === entry) || null;
    else if (question.type === "aspects" && Array.isArray(entry) && entry.length === 3 && entry.every((id) => ASPECTS[id])) value = entry;
    else if (question.type === "multi-cast" && Array.isArray(entry) && entry.length > 0 && entry.every((n) => ALL_CAST.includes(n))) value = entry;
    if (!value) break;
    picks.push(makePick(question, value));
  }
  return picks;
}

const winnerOf = (picks) => topSeasons(scoreFromPicks(picks), 1)[0].season;

function readStart() {
  if (typeof window === "undefined") return { picks: [], friend: null };
  const picks = restorePicks();
  const params = new URLSearchParams(window.location.search);
  const season = parseInt(params.get("s") || "", 10);
  const typeId = params.get("a");
  let friend = season && SEASONS[season] ? { season, type: ARCHETYPES[typeId] || null } : null;
  // A finished quiz whose result matches the link is the fan refreshing their
  // own result, not a friend's link.
  if (friend && picks.length >= TOTAL_ROUNDS && winnerOf(picks) === friend.season) {
    const stored = storage.get(FRIEND_KEY);
    friend = stored && SEASONS[stored.season] ? { season: stored.season, type: ARCHETYPES[stored.typeId] || null } : null;
  } else if (friend) {
    storage.set(FRIEND_KEY, { season, typeId });
  } else {
    storage.clear(FRIEND_KEY);
  }
  return { picks, friend };
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// A full-stage line that holds for a beat. Tap it to skip.
function TitleCard({ onDone, hold, children, note }) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, hold);
    return () => window.clearTimeout(timer);
  }, [onDone, hold]);
  return (
    <button type="button" className="title-card" onClick={onDone}>
      <span className="title-card-line">{children}</span>
      {note && <span className="title-card-note">{note}</span>}
    </button>
  );
}

// The fifth time through earns a sentence. Kept in the browser, counted only
// when a quiz is actually finished, never on a refresh.
const RUNS_KEY = "snl-oracle-runs";
function countRun() {
  try {
    const runs = (parseInt(window.localStorage.getItem(RUNS_KEY) || "0", 10) || 0) + 1;
    window.localStorage.setItem(RUNS_KEY, String(runs));
    return runs;
  } catch (e) {
    return 0;
  }
}

export default function App() {
  const start = useMemo(readStart, []);
  const [picks, setPicks] = useState(start.picks);
  const [friend] = useState(start.friend);
  const [started, setStarted] = useState(start.picks.length > 0 || !start.friend);
  const [revealed, setRevealed] = useState(start.picks.length >= TOTAL_ROUNDS);
  // Every cold open ends on the same line. This one plays after the first answer.
  const [opened, setOpened] = useState(start.picks.length > 0);
  const [fiveTimer, setFiveTimer] = useState(false);
  const showtime = useMemo(() => isShowtime(), []);

  const round = picks.length;
  const done = round >= TOTAL_ROUNDS;
  const question = useMemo(() => (done ? null : nextQuestion(picks)), [picks, done]);
  const finished = done || (!question && round > 0);
  const lit = useMemo(() => (started ? litSeasons(picks) : SEASON_NUMBERS), [picks, started]);
  const litBefore = useMemo(() => (started && picks.length > 0 ? litSeasons(picks.slice(0, -1)) : SEASON_NUMBERS), [picks, started]);

  useEffect(() => {
    storage.set(PICKS_KEY, picks.map((p) => (p.type === "single" ? p.value.label : p.value)));
  }, [picks]);

  // A new question starts at the top of the page.
  useEffect(() => {
    if (typeof window !== "undefined") window.scrollTo(0, 0);
  }, [round, revealed, started]);

  // Photos start loading two rounds before the cast round needs them.
  const { photos } = useWikipediaPhotos(ALL_CAST, round >= 3 && !PREVIEW);

  const answer = (value) => {
    if (!question) return;
    const next = [...picks, makePick(question, value)];
    setPicks(next);
    if (prefersReducedMotion()) {
      setOpened(true);
      if (next.length >= TOTAL_ROUNDS) setRevealed(true);
    }
    if (next.length >= TOTAL_ROUNDS) setFiveTimer(countRun() === 5);
  };
  const back = () => setPicks(picks.slice(0, -1));
  const reset = () => {
    setPicks([]);
    setRevealed(false);
    setFiveTimer(false);
    setAddress();
  };
  const begin = () => {
    setStarted(true);
    setAddress();
  };

  const onLanding = !started || (round === 0 && !finished);
  const common = { round, total: TOTAL_ROUNDS, onAnswer: answer, onBack: round > 0 ? back : null };

  // The line under the lights says what they are, then says what each answer did.
  const total = SEASON_NUMBERS.length;
  const switchedOff = litBefore.length - lit.length;
  let caption;
  if (!started || onLanding) {
    caption = <>Each light is one season of SNL. Your answers switch them off until one is left.</>;
  } else if (finished) {
    caption = <>The last light on is your season.</>;
  } else if (lit.length >= total) {
    caption = <>All <strong>{total}</strong> seasons still lit.</>;
  } else {
    caption = (
      <>
        <span><strong>{lit.length}</strong> {lit.length === 1 ? "season" : "seasons"} still lit.</span>
        {switchedOff > 0 && <span>Your answer switched off {switchedOff}.</span>}
      </>
    );
  }

  let body;
  if (!started) {
    body = <FriendResult friend={friend} onStart={begin} />;
  } else if (round === 1 && !opened) {
    body = (
      <TitleCard onDone={() => setOpened(true)} hold={1700}>
        Live from New York, it's the SNL Oracle!
      </TitleCard>
    );
  } else if (!finished) {
    // Keyed by round so each question mounts fresh, with its own animation and state.
    if (question.type === "aspects") body = <LanesRound key={round} q={question} {...common} />;
    else if (question.type === "multi-cast") body = <CastRound key={round} q={question} picks={picks} photos={photos} {...common} />;
    else body = <SingleRound key={round} q={question} {...common} />;
  } else if (!revealed) {
    body = (
      <TitleCard onDone={() => setRevealed(true)} hold={1900} note="The Oracle has it.">
        One light left.
      </TitleCard>
    );
  } else {
    body = <Results picks={picks} photos={photos} friend={friend} fiveTimer={fiveTimer} onReset={reset} />;
  }

  return (
    <div className="stage">
      <div className={`column${onLanding ? " is-landing" : ""}`}>
        {/* The rail is the full height of the first row, so on a wide screen the
            marquee can stick inside it and let go before it reaches the footer. */}
        <div className="rail">
          <Marquee
            lit={lit}
            winner={finished ? lit[0] : null}
            compact={!onLanding}
            caption={caption}
            aside={showtime ? "It is on right now, you know." : null}
          />
        </div>
        <main>{body}</main>
        {(onLanding || (finished && revealed)) && <Footer />}
      </div>
    </div>
  );
}
