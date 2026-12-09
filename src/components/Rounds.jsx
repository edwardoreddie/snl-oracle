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
import { RUNDOWN, findEgg } from "../data/eggs.js";
import { initials } from "../lib/photos.js";

/* ============================================================
   THE THREE KINDS OF ROUND
     SingleRound   tap one answer, move on
     LanesRound    pick three of eleven
     CastRound     pick up to three faces

   Each round is a cue card: the prompt, then the answers as bars.
   The cards still to come show as edges under it. The dock at the
   bottom holds Back, the count, and Next when a round needs one.
   ============================================================ */

// The card's corner mark: where this question would fall in an episode.
function CardFoot({ round }) {
  const slot = RUNDOWN[round];
  if (!slot) return null;
  return (
    <p className="card-foot">
      <span>{slot.slot}, {slot.time}</span>
    </p>
  );
}

// One edge per card left in the stack, three at most.
function Deck({ round, total }) {
  const left = Math.min(3, total - round - 1);
  if (left <= 0) return null;
  return (
    <div className="deck" aria-hidden="true">
      {Array.from({ length: left }).map((_, i) => <span key={i} />)}
    </div>
  );
}

// Back on the left, where a thumb finds it. The count in the middle, unless the
// round has something to say (how many are picked). Next on the right when the
// round needs one.
function Dock({ onBack, children, action }) {
  return (
    <nav className="dock" aria-label="Quiz progress">
      {onBack ? (
        <button type="button" className="btn is-quiet" onClick={onBack} aria-label="Back to the previous question">Back</button>
      ) : (
        <span className="dock-spacer" />
      )}
      <div className="dock-status" aria-live="polite">{children}</div>
      {action || <span className="dock-spacer" />}
    </nav>
  );
}

const Count = ({ round, total }) => <>Question <strong>{round + 1}</strong> of {total}</>;

export function SingleRound({ q, round, total, onAnswer, onBack }) {
  const [chosen, setChosen] = useState(null);
  const choose = (option) => {
    if (chosen) return;
    setChosen(option.label);
    // A beat of highlighter on the answer, so the tap visibly landed before the card is pulled.
    window.setTimeout(() => onAnswer(option), 200);
  };
  const twoUp = q.options.length > 6 && q.options.every((o) => o.label.length < 44);
  return (
    <div className="round">
      <article className="card">
        <h2 className="prompt">{q.prompt}</h2>
        {q.sub && <p className="prompt-sub">{q.sub}</p>}
        <div className={`options${twoUp ? " is-two-up" : ""}`}>
          {q.options.map((option, i) => (
            <button
              key={option.label}
              type="button"
              className={`option${chosen === option.label ? " is-chosen" : ""}${chosen && chosen !== option.label ? " is-fading" : ""}`}
              style={{ "--i": i }}
              onClick={() => choose(option)}
            >
              <span className="option-label">{option.label}</span>
              {option.sub && <span className="option-sub">{option.sub}</span>}
            </button>
          ))}
        </div>
        <CardFoot round={round} />
      </article>
      <Deck round={round} total={total} />
      {/* The first card sits on the landing page, which has a footer and nothing to go back to. */}
      {round > 0 && (
        <Dock onBack={onBack}>
          <Count round={round} total={total} />
        </Dock>
      )}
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
      <article className="card">
        <h2 className="prompt">{q.prompt}</h2>
        {q.sub && <p className="prompt-sub">{q.sub}</p>}
        <div className="options is-two-up">
          {ASPECT_IDS.map((id, i) => {
            const lane = ASPECTS[id];
            const order = selected.indexOf(id) + 1;
            return (
              <button
                key={id}
                type="button"
                className={`option has-order${order ? " is-on" : ""}`}
                style={{ "--i": i }}
                aria-pressed={order > 0}
                disabled={!order && selected.length >= q.max}
                onClick={() => toggle(id)}
              >
                <span className="option-label">{lane.label}</span>
                <span className="option-sub">{lane.sub}</span>
                {order > 0 && <span className="option-order" aria-hidden="true">{order}</span>}
              </button>
            );
          })}
        </div>
        <CardFoot round={round} />
      </article>
      <Deck round={round} total={total} />
      <Dock
        onBack={onBack}
        action={
          <button type="button" className="btn is-amber" disabled={!ready} onClick={() => ready && onAnswer(selected)}>
            Next
          </button>
        }
      >
        {ready ? <strong>Three picked</strong> : <>Pick <strong>{remaining}</strong> more</>}
      </Dock>
    </div>
  );
}

function Face({ name, photo, on, disabled, onToggle }) {
  return (
    <button type="button" className={`face${on ? " is-on" : ""}`} aria-pressed={on} disabled={disabled} onClick={() => onToggle(name)}>
      <span className="face-frame">
        {photo ? <img src={photo} alt="" loading="lazy" /> : <span className="face-initials">{initials(name)}</span>}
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
  // Type a character and the search finds who played them.
  const egg = useMemo(() => findEgg(search), [search]);
  const byName = ALL_CAST
    .filter((name) => (search ? name.toLowerCase().includes(search) : true))
    .filter((name) => (era ? castInEra(name, era) : true));
  const everyone = egg ? [...egg.who, ...byName.filter((name) => !egg.who.includes(name))] : byName;
  const full = selected.length >= q.max;

  const face = (name) => (
    <Face key={name} name={name} photo={photos[name]} on={selected.includes(name)} disabled={full && !selected.includes(name)} onToggle={toggle} />
  );

  return (
    <div className="round">
      <article className="card">
        <h2 className="prompt">{q.prompt}</h2>
        {q.sub && <p className="prompt-sub">{q.sub}</p>}

        <div className="cast-picked">
          {selected.length === 0 ? (
            <span className="cast-hint">Tap a face, or search.</span>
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
        {egg && <p className="cast-egg" role="status">{egg.line}</p>}

        {!filtering && hunch.length > 0 && (
          <section className="cast-section">
            <h3 className="cast-head">The Oracle's hunch</h3>
            <p className="cast-note">It thinks at least one of yours is in here.</p>
            <div className="faces">{hunch.map(face)}</div>
          </section>
        )}

        <section className="cast-section">
          <h3 className="cast-head">{filtering ? `${everyone.length} of ${ALL_CAST.length}` : "Everyone"}</h3>
          <div className="cast-eras">
            {[{ id: null, label: "All" }, ...CAST_ERAS].map((chip) => (
              <button key={chip.id || "all"} type="button" className={`chip${era === chip.id ? " is-on" : ""}`} aria-pressed={era === chip.id} onClick={() => setEra(chip.id)}>
                {chip.label}
              </button>
            ))}
          </div>
          {filtering || showAll || hunch.length === 0 ? (
            <div className="faces">{everyone.map(face)}</div>
          ) : (
            <div className="button-col">
              <button type="button" className="btn is-second is-wide" onClick={() => setShowAll(true)}>
                Show all {ALL_CAST.length} faces
              </button>
            </div>
          )}
          {everyone.length === 0 && !egg && <p className="empty">Nobody in the cast matches that. Try part of a last name.</p>}
        </section>
        <CardFoot round={round} />
      </article>
      <Deck round={round} total={total} />

      <Dock
        onBack={onBack}
        action={
          <button type="button" className="btn is-amber" disabled={selected.length === 0} onClick={() => selected.length > 0 && onAnswer(selected)}>
            Lock in
          </button>
        }
      >
        {selected.length === 0 ? <Count round={round} total={total} /> : <><strong>{selected.length}</strong> of {q.max} picked</>}
      </Dock>
    </div>
  );
}
