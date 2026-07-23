// MatchView.jsx — one stop beat at a time: stop banner → crowd card (speech
// bubble + speaker) → fanned 3-card hand (tap to enlarge, tap to play) →
// verdict flash + feedback. Variant solo (Federalist / Anti-Federalist), so
// it's always your turn, no branch, no map. Unlike Patriot/Loyalist, each side
// has a FULLY different hand underneath — different worries, different cards —
// so nothing here compares "your side" against a shared prompt; it just renders
// whatever the server sends.

import { useEffect, useRef, useState } from 'react';
import { emitAck, errorText } from '../../services/socket.js';
import { Art } from '../../services/assets.jsx';
import VocabText from './VocabText.jsx';
import RatifyMeters from '../shared/RatifyMeters.jsx';

const SIDE_LABEL = { federalist: 'Federalist', antifederalist: 'Anti-Federalist' };

export default function MatchView({ state, dispatch }) {
  const { match } = state;
  const { begin, eventCard, turn, feedback } = match;
  const side = begin.side;

  // The engine batches the next stop's card+turn together with this stop's
  // LAST turn:resolution — eventCard AND turn have both already raced ahead
  // by the time this feedback renders. Pin the header to the last stop seen
  // before feedback started so it doesn't read "Stop 3" over a Stop 2
  // verdict.
  const settledStopRef = useRef(null);
  if (!feedback) settledStopRef.current = eventCard?.chapter || turn?.chapter || settledStopRef.current;
  const stop = feedback ? (settledStopRef.current || eventCard?.chapter || turn?.chapter) : (eventCard?.chapter || turn?.chapter);

  return (
    <div className="match">
      <header className="match-header">
        <div className={`nation-chip ${side}`}>{SIDE_LABEL[side] || side}</div>
        {stop && (
          <div className="chapter-chip">
            Stop {stop.index + 1} of {stop.count} · {stop.date}
          </div>
        )}
      </header>

      <RatifyMeters meters={match.meters} />

      <div className="match-body single">
        <section className="action-panel" aria-live="polite">
          {feedback ? (
            <FeedbackPanel
              feedback={feedback}
              matchEnded={!!state.matchEnd}
              onContinue={() => dispatch({ type: 'dismiss-feedback' })}
            />
          ) : eventCard ? (
            <StopCard eventCard={eventCard} onContinue={() => dispatch({ type: 'dismiss-event' })} />
          ) : turn?.yourTurn && turn.kind === 'decision' ? (
            <CrowdAndCards turn={turn} />
          ) : (
            <div className="waiting-panel"><div className="pulse-dot" aria-hidden="true" /><p>Steady…</p></div>
          )}
        </section>
      </div>
    </div>
  );
}

/* -------- panels -------- */

function StopCard({ eventCard, onContinue }) {
  const st = eventCard.chapter;
  return (
    <div className="event-card">
      <div className="event-kicker">Stop {st.index + 1} of {st.count} · {st.date}</div>
      <h2>{st.title}</h2>
      <Art name={st.image} alt={st.title} className="event-art" />
      <p className="event-text"><VocabText text={eventCard.text} /></p>
      <button className="btn big" onClick={onContinue}>Take the stage</button>
    </div>
  );
}

function CrowdAndCards({ turn }) {
  return (
    <div className="crowd-scene">
      <div className="crowd-progress">Worry {(turn.stepInChapter ?? 0) + 1} of {turn.chapterSteps ?? 1}</div>
      <div className="speech-bubble">
        {turn.speaker && <div className="speaker-name">{turn.speaker}</div>}
        <p className="speech-text">{turn.prompt}</p>
      </div>
      <CardFan turn={turn} />
    </div>
  );
}

function CardFan({ turn }) {
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  // Synchronous double-tap lock — same reasoning as every other engine client:
  // the server acks before pushing turn:resolution, so a second tap in the same
  // frame must never slip through on stale state.
  const busyRef = useRef(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    busyRef.current = false;
    setBusy(false);
    setSelected(null);
    setErr('');
  }, [turn.stepIndex]);

  async function play(choiceIndex) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    const res = await emitAck('student:submit_move', { move: { kind: 'decision', choiceIndex } });
    if (!res.ok) { setErr(errorText(res.error)); busyRef.current = false; setBusy(false); }
  }

  function tapCard(i) {
    if (busy) return;
    if (selected === i) play(i);
    else setSelected(i);
  }

  return (
    <div className="card-fan-wrap">
      <p className="fan-hint muted">{selected == null ? 'Tap a card to look closer.' : 'Tap it again — or press Play — to argue it.'}</p>
      <div className="card-fan">
        {(turn.choices || []).map((label, i) => (
          <button
            key={i}
            type="button"
            className={`arg-card fan-${i}${selected === i ? ' selected' : ''}${selected != null && selected !== i ? ' dimmed' : ''}`}
            disabled={busy}
            onClick={() => tapCard(i)}
          >
            <span className="arg-card-text">{label}</span>
          </button>
        ))}
      </div>
      {selected != null && (
        <button className="btn big play-card-btn" disabled={busy} onClick={() => play(selected)}>
          {busy ? 'Arguing…' : '▶ Play this card'}
        </button>
      )}
      <p className="err" role="alert">{err}</p>
    </div>
  );
}

const VERDICT_UI = {
  right: { label: 'Convincing!', className: 'right', icon: '✅' },
  partial: { label: 'Half right', className: 'partial', icon: '⚠️' },
  wrong: { label: 'Missed the mark', className: 'wrong', icon: '❌' },
};

function FeedbackPanel({ feedback, matchEnded, onContinue }) {
  const v = VERDICT_UI[feedback.verdict] || VERDICT_UI.partial;
  return (
    <div className="feedback-panel">
      <div className={`verdict-badge ${v.className} flash`}>
        <span aria-hidden="true">{v.icon}</span> {v.label}
      </div>
      <p className="feedback-text"><VocabText text={feedback.feedback} /></p>
      <div className="effects-row">
        {Object.entries(feedback.effects || {}).map(([k, val]) => (
          <span key={k} className={`effect-chip ${val > 0 ? 'up' : val < 0 ? 'down' : 'flat'}`}>
            {k === 'convinced' ? '🗣️ Convinced' : k === 'press' ? '📰 Press' : k} {val > 0 ? `+${val}` : val}
          </span>
        ))}
      </div>
      <button className="btn big" onClick={onContinue}>
        {matchEnded ? 'See how it ends' : 'Continue'}
      </button>
    </div>
  );
}
