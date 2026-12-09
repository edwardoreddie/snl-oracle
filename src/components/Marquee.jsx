import { LAST_SEASON, SEASON_NUMBERS } from "../logic.js";

/* ============================================================
   THE MARQUEE

   The bulbs are the seasons, one each. They go dark as the Oracle
   rules seasons out, and the last one lit is the answer. Seasons
   are scattered across the two rows so a fan can watch the lights
   go out without reading the era off the position.
   ============================================================ */

function gcd(a, b) { return b ? gcd(b, a % b) : a; }

// A step that visits every seat exactly once, whatever the season count is.
const STEP = (() => {
  for (let step = 23; step < 23 + LAST_SEASON; step++) if (gcd(step, LAST_SEASON) === 1) return step;
  return 1;
})();

const SEATS = (() => {
  const seats = Array(LAST_SEASON).fill(null);
  SEASON_NUMBERS.forEach((season) => { seats[(season * STEP) % LAST_SEASON] = season; });
  const half = Math.ceil(LAST_SEASON / 2);
  return [seats.slice(0, half), seats.slice(half)];
})();

export function Marquee({ lit, winner = null, compact = false, caption = null }) {
  const litSet = new Set(lit);
  return (
    <header className={`marquee${compact ? " is-compact" : ""}`}>
      <div className="bulbs" aria-hidden="true">
        {SEATS.map((row, r) => (
          <div className="bulb-row" key={r}>
            {row.map((season, i) => {
              const on = litSet.has(season);
              const className = `bulb${on ? " is-lit" : ""}${on && season === winner ? " is-winner" : ""}`;
              return <span key={season} className={className} style={{ animationDelay: `${((i * 7 + r * 3) % 11) * 0.29}s` }} />;
            })}
          </div>
        ))}
      </div>
      {caption && <div className="bulb-caption" aria-live="polite">{caption}</div>}
      {!compact && <div className="marquee-kicker">★ LIVE FROM NEW YORK ★</div>}
      <h1 className="marquee-title">The SNL Oracle</h1>
      {!compact && (
        <>
          <p className="marquee-pitch">
            Tell the Oracle what you love. It names your peak season, guesses your age, and hands you a rewatch list.
          </p>
          <p className="marquee-count">Nine questions. About two minutes.</p>
        </>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-domain">studio8h.fan</div>
      An unaffiliated fan project. Not associated with, endorsed by, or sponsored by NBC, Broadway Video, or Saturday
      Night Live. SNL and all sketch and character names are property of their respective owners. Photos via Wikimedia.
    </footer>
  );
}
