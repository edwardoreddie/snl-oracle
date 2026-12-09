import { useMemo, useState } from "react";
import {
  ALL_CAST,
  ASPECTS,
  ASPECT_IDS,
  CAST_ERAS,
  castHunch,
  castInEra,
  tenureLabel,
} from "../logic.js";
import { initials, nameHue } from "../lib/photos.js";

/* ============================================================
   THE THREE KINDS OF ROUND
     SingleRound   tap one answer, move on
     LanesRound    pick three of eleven
     CastRound     pick up to three faces
   Every round ends in the same dock: Back, how many seasons are
   still lit, and a Next button when the round needs one.
   ============================================================ */

function RoundHead({ q, round, total }) {
  return (
    <>
      <div className="round-meta">
        <span className="label">{q.title}</span>
        <span className="label">{round + 1} of {total}</span>
      </div>
      <h2 className="round-prompt">{q.prompt}</h2>
      {q.sub && <p className="round-sub">{q.sub}</p>}
    </>
  );
}

function Steps({ round, total }) {
  return (
    <span className="steps" role="img" aria-label={`Question ${round + 1} of ${total}`}>
      {Array.from({ length: total }).map((_, i) => (
        <span key={i} className={`step${i < round ? " is-done" : ""}${i === round ? " is-now" : ""}`} />
      ))}
    </span>
  );
}

// Back on the left, where a thumb finds it. Progress in the middle, unless the
// round has something to say (how many are picked). Next on the right when the
// round needs one.
function Dock({ onBack, children, action }) {
  return (
    <nav className="dock">
      {onBack ? (
        <button type="button" className="btn is-quiet" onClick={onBack} aria-label="Back to the previous question">← Back</button>
      ) : (
        <span className="dock-spacer" />
      )}
      <div className="dock-status" aria-live="polite">{children}</div>
      {action || <span className="dock-spacer" />}
    </nav>
  );
}

export function SingleRound({ q, round, total, onAnswer, onBack }) {
  const [chosen, setChosen] = useState(null);
  const choose = (option) => {
    if (chosen) return;
    setChosen(option.label);
    // A beat of gold on the answer, so the tap visibly landed before the screen changes.
    window.setTimeout(() => onAnswer(option), 190);
  };
  const twoUp = q.options.length > 6 && q.options.every((o) => o.label.length < 44);
  return (
    <div className="round">
      <RoundHead q={q} round={round} total={total} />
      <div className={`options${twoUp ? " is-two-up" : ""}`}>
        {q.options.map((option) => (
          <button
            key={option.label}
            type="button"
            className={`option${chosen === option.label ? " is-chosen" : ""}${chosen && chosen !== option.label ? " is-fading" : ""}`}
            onClick={() => choose(option)}
          >
            <span className="option-label">{option.label}</span>
            {option.sub && <span className="option-sub">{option.sub}</span>}
          </button>
        ))}
      </div>
      <Dock onBack={onBack}>
        <Steps round={round} total={total} />
      </Dock>
    </div>
  );
}

export function LanesRound({ q, round, total, onAnswer, onBack }) {
  const [selected, setSelected] = useState([]);
  const toggle = (id) => {
    if (selected.includes(id)) setSelected(selected.filter((x) => x !== id));
    else if (selected.length < q.max) setSelected([...selected, id]);
  };
  const ready = selected.length === q.min;
  const remaining = q.min - selected.length;
  return (
    <div className="round">
      <RoundHead q={q} round={round} total={total} />
      <div className="options is-two-up">
        {ASPECT_IDS.map((id) => {
          const lane = ASPECTS[id];
          const order = selected.indexOf(id) + 1;
          return (
            <button
              key={id}
              type="button"
              className={`option has-badge${order ? " is-on" : ""}`}
              aria-pressed={order > 0}
              disabled={!order && selected.length >= q.max}
              onClick={() => toggle(id)}
            >
              {order > 0 && <span className="option-badge" aria-hidden="true">{order}</span>}
              <span className="option-label">{lane.label}</span>
              <span className="option-sub">{lane.sub}</span>
            </button>
          );
        })}
      </div>
      <Dock
        onBack={onBack}
        action={
          <button type="button" className="btn is-gold" disabled={!ready} onClick={() => ready && onAnswer(selected)}>
            Next →
          </button>
        }
      >
        {ready ? <strong>Three picked</strong> : <>Pick <strong>{remaining}</strong> more</>}
      </Dock>
    </div>
  );
}

function Face({ name, photo, on, disabled, onToggle }) {
  const hue = nameHue(name);
  return (
    <button type="button" className={`face${on ? " is-on" : ""}`} aria-pressed={on} disabled={disabled} onClick={() => onToggle(name)}>
      <span
        className="face-frame"
        style={photo ? undefined : { background: `linear-gradient(135deg, hsl(${hue}, 55%, 22%) 0%, hsl(${(hue + 40) % 360}, 60%, 12%) 100%)` }}
      >
        {photo ? (
          <img src={photo} alt="" loading="lazy" />
        ) : (
          <span className="face-initials" style={{ color: `hsl(${hue}, 60%, 76%)` }}>{initials(name)}</span>
        )}
      </span>
      <span className="face-name">
        {name}
        <span className="face-years">{tenureLabel(name)}</span>
      </span>
    </button>
  );
}

export function CastRound({ q, round, total, picks, photos, onAnswer, onBack }) {
  const [selected, setSelected] = useState([]);
  const [query, setQuery] = useState("");
  const [era, setEra] = useState(null);
  const [showAll, setShowAll] = useState(false);

  const hunch = useMemo(() => castHunch(picks, 9), [picks]);
  const toggle = (name) => {
    if (selected.includes(name)) setSelected(selected.filter((n) => n !== name));
    else if (selected.length < q.max) setSelected([...selected, name]);
  };

  const search = query.trim().toLowerCase();
  const filtering = search.length > 0 || era !== null;
  const everyone = ALL_CAST
    .filter((name) => (search ? name.toLowerCase().includes(search) : true))
    .filter((name) => (era ? castInEra(name, era) : true));
  const full = selected.length >= q.max;

  const face = (name) => (
    <Face key={name} name={name} photo={photos[name]} on={selected.includes(name)} disabled={full && !selected.includes(name)} onToggle={toggle} />
  );

  return (
    <div className="round">
      <RoundHead q={q} round={round} total={total} />

      <div className="cast-tools">
        <div className="cast-picked">
          {selected.length === 0 ? (
            <span className="label is-red">Tap a face below</span>
          ) : (
            selected.map((name) => (
              <button key={name} type="button" className="chip is-picked" onClick={() => toggle(name)} aria-label={`Remove ${name}`}>
                {name} <span className="chip-x" aria-hidden="true">×</span>
              </button>
            ))
          )}
        </div>
        <input
          type="search"
          className="cast-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search all ${ALL_CAST.length} by name`}
          aria-label="Search the cast by name"
        />
      </div>

      {!filtering && hunch.length > 0 && (
        <section className="cast-section">
          <div className="cast-section-head">
            <span className="label is-gold">The Oracle's hunch</span>
          </div>
          <p className="cast-note">It thinks at least one of yours is in this row.</p>
          <div className="faces">{hunch.map(face)}</div>
        </section>
      )}

      <section className="cast-section">
        <div className="cast-section-head">
          <span className="label is-gold">Everyone</span>
          {filtering && <span className="label">{everyone.length} of {ALL_CAST.length}</span>}
        </div>
        <div className="cast-eras">
          {[{ id: null, label: "All" }, ...CAST_ERAS].map((chip) => (
            <button key={chip.id || "all"} type="button" className={`chip${era === chip.id ? " is-on" : ""}`} aria-pressed={era === chip.id} onClick={() => setEra(chip.id)}>
              {chip.label}
            </button>
          ))}
        </div>
        {filtering || showAll || hunch.length === 0 ? (
          <div className="faces" style={{ marginTop: 16 }}>{everyone.map(face)}</div>
        ) : (
          <button type="button" className="btn is-wide" style={{ marginTop: 16 }} onClick={() => setShowAll(true)}>
            Show all {ALL_CAST.length} faces
          </button>
        )}
        {everyone.length === 0 && <p className="empty">Nobody in the cast matches that. Try part of a last name.</p>}
      </section>

      <Dock
        onBack={onBack}
        action={
          <button type="button" className="btn is-gold" disabled={selected.length === 0} onClick={() => selected.length > 0 && onAnswer(selected)}>
            Lock in →
          </button>
        }
      >
        {selected.length === 0 ? <Steps round={round} total={total} /> : <><strong>{selected.length}</strong> of {q.max} picked</>}
      </Dock>
    </div>
  );
}
