import { FEEDBACK_URL, LAST_SEASON, SEASONS, SEASON_NUMBERS } from "../logic.js";

/* ============================================================
   THE MARQUEE

   A string of lights across the top, one per season, in order:
   1975 on the left, this season on the right. Lights switch off as
   the Oracle rules seasons out, and the last one lit is the answer.

   The first version scattered the seasons so nobody could read the
   era off the position. It looked good and explained nothing. In
   order, with the years underneath, a fan can watch whole decades
   go dark and see where the last light sits.
   ============================================================ */

// Two staggered rows that read as one line: odd seasons on top, even below.
const ROWS = [
  SEASON_NUMBERS.filter((season) => season % 2 === 1),
  SEASON_NUMBERS.filter((season) => season % 2 === 0),
];

// A year under every tenth season: 1975, 1985, and so on.
const YEARS = SEASON_NUMBERS.filter((season) => (season - 1) % 10 === 0);

const place = (season) => ((season - 1) / (LAST_SEASON - 1)) * 100;

export function Marquee({ lit, winner = null, compact = false, caption = null, aside = null }) {
  const litSet = new Set(lit);
  return (
    <header className={`marquee${compact ? " is-compact" : ""}`}>
      {compact && <h1 className="wordmark">The SNL Oracle</h1>}
      <div className="lights" aria-hidden="true">
        <div className="bulbs">
          {ROWS.map((row, r) => (
            <div className="bulb-row" key={r}>
              {row.map((season) => {
                const on = litSet.has(season);
                return <span key={season} className={`bulb${on ? " is-lit" : ""}${on && season === winner ? " is-winner" : ""}`} style={{ "--n": season - 1 }} />;
              })}
            </div>
          ))}
        </div>
        <div className="bulb-years">
          {YEARS.map((season, i) => {
            const edge = i === 0 ? " is-first" : i === YEARS.length - 1 ? " is-last" : "";
            return (
              <span key={season} className={`bulb-year${edge}`} style={{ left: `${place(season)}%` }}>
                {SEASONS[season].year}
              </span>
            );
          })}
        </div>
      </div>
      {caption && <p className="bulb-caption" aria-live="polite">{caption}</p>}
      {!compact && (
        <>
          <h1 className="title">The SNL Oracle</h1>
          <p className="pitch">
            Tell it what you love about Saturday Night Live. It names your peak season, guesses your age, and hands you
            a rewatch list. Nine questions, about two minutes.
          </p>
          {aside && <p className="pitch is-aside">{aside}</p>}
        </>
      )}
    </header>
  );
}

// The back of the card. The sign-off is the one the Update desk used to close on.
export function Footer() {
  return (
    <footer className="back">
      <p className="back-signoff">Good night, and have a pleasant tomorrow.</p>
      <p className="back-text">
        Built by one fan. <a href={FEEDBACK_URL} target="_blank" rel="noreferrer">Found something off? Tell me.</a>
      </p>
      <p className="back-domain">studio8h.fan</p>
      <p className="back-imprint">
        An unaffiliated fan project. Not associated with, endorsed by, or sponsored by NBC, Broadway Video, or Saturday
        Night Live. SNL and all sketch and character names are property of their respective owners. Photos via Wikimedia.
      </p>
    </footer>
  );
}
