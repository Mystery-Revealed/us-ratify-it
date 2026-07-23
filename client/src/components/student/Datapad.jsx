// Datapad.jsx — the student game. A small state machine over socket pushes:
// title → join (class code + name) → side pick → (approval) → briefing →
// match (4 stops, 8 graded plays) → result. Variant solo, no branch: each side
// has its OWN full hand of worries and cards (unlike Patriot/Loyalist, where
// both leanings faced identical prompts) — the picked side changes everything
// the student sees from match:begin on. The server owns all truth; this
// component only renders what it's told.

import { useEffect, useReducer, useRef } from 'react';
import { getSocket, emitAck, errorText } from '../../services/socket.js';
import { Art } from '../../services/assets.jsx';
import VocabText from './VocabText.jsx';
import MatchView from './MatchView.jsx';
import ResultScreen from './ResultScreen.jsx';

const SIDES = [
  {
    key: 'federalist',
    name: 'Federalist',
    motto: 'Publius',
    image: 'side_federalist.webp',
    blurb: 'You believe thirteen states must stand as one strong union. Your essays, the Federalist Papers, are winning minds in every city. Now ride the circuit and get it ratified.',
  },
  {
    key: 'antifederalist',
    name: 'Anti-Federalist',
    motto: 'Where are your rights?',
    image: 'side_antifederalist.webp',
    blurb: 'You read every page of the new plan and find no list of rights. So you fight beside Patrick Henry and George Mason. Your rule is firm: no ratification without written rights.',
  },
];

const BRIEFING = {
  federalist: {
    title: 'You are a Federalist campaigner.',
    text: "It's fall 1787. Nine of thirteen states must say yes to make this Constitution law. Your first stop is being drawn up — stand ready.",
  },
  antifederalist: {
    title: 'You are an Anti-Federalist campaigner.',
    text: "It's fall 1787. You won't back a Constitution with no rights in writing. Your first stop is being drawn up — stand ready.",
  },
};

const SIDE_LABEL = { federalist: 'Federalist', antifederalist: 'Anti-Federalist' };

const initialState = {
  screen: 'title', // title | how | join | side_pick | waiting_approval | briefing | match | result | ended
  joinCode: '',
  name: '',
  side: null, // 'federalist' | 'antifederalist'
  studentId: null,
  error: '',
  endedMessage: '',
  match: null,
  matchEnd: null,
};

function freshMatch(begin) {
  return {
    begin,
    meters: begin.meters,
    eventCard: null,
    turn: null,
    feedback: null,
  };
}

// Merge live payloads (chapter:event, turn:begin, turn:resolution) into the match.
function mergeLive(match, payload) {
  const next = { ...match };
  if (payload.meters) next.meters = payload.meters;
  return next;
}

function reducer(state, action) {
  switch (action.type) {
    case 'ui':
      return { ...state, ...action.patch };
    case 'joined':
      return {
        ...state,
        studentId: action.studentId,
        error: '',
        screen: action.approved ? 'briefing' : 'waiting_approval',
      };
    case 'approved':
      return { ...state, screen: state.screen === 'waiting_approval' ? 'briefing' : state.screen };
    case 'match:begin':
      return { ...state, screen: 'match', matchEnd: null, side: action.payload.side, match: freshMatch(action.payload) };
    case 'chapter:event': {
      if (!state.match) return state;
      const match = mergeLive(state.match, action.payload);
      return { ...state, match: { ...match, eventCard: action.payload } };
    }
    case 'turn:begin': {
      if (!state.match) return state;
      const match = mergeLive(state.match, action.payload);
      return { ...state, match: { ...match, turn: action.payload } };
    }
    case 'turn:resolution': {
      if (!state.match) return state;
      const match = mergeLive(state.match, action.payload);
      return { ...state, match: { ...match, feedback: action.payload } };
    }
    case 'match:end': {
      // Hold the result until pending feedback is dismissed (chronological order).
      const showNow = !state.match?.feedback;
      return { ...state, matchEnd: action.payload, screen: showNow ? 'result' : state.screen };
    }
    case 'dismiss-feedback': {
      if (!state.match) return state;
      if (state.matchEnd) return { ...state, screen: 'result', match: { ...state.match, feedback: null } };
      return { ...state, match: { ...state.match, feedback: null } };
    }
    case 'dismiss-event':
      return state.match ? { ...state, match: { ...state.match, eventCard: null } } : state;
    case 'sync': {
      const s = action.sync;
      if (s.screen === 'waiting_approval') return { ...state, screen: 'waiting_approval' };
      if (s.screen === 'lobby') return { ...state, screen: 'briefing', side: s.nation };
      if (s.screen === 'result') return { ...state, screen: 'result', matchEnd: s.matchEnd };
      if (s.screen === 'match') {
        const match = freshMatch(s.matchBegin);
        return {
          ...state,
          screen: 'match',
          side: s.matchBegin.side,
          matchEnd: null,
          match: { ...match, eventCard: s.chapterEvent, turn: s.turn },
        };
      }
      return state;
    }
    case 'removed':
      return { ...initialState, screen: 'join', joinCode: state.joinCode, name: '', error: 'Your teacher removed you from the session. You can join again.' };
    case 'ended':
      return { ...initialState, screen: 'ended', endedMessage: 'Your teacher ended this session. The ratification fight is told.' };
    case 'play-again':
      return { ...initialState, screen: 'join', joinCode: state.joinCode, name: state.name };
    default:
      return state;
  }
}

export default function Datapad() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const socket = getSocket();
    const on = (event, type) => {
      const fn = (payload) => dispatch({ type, payload });
      socket.on(event, fn);
      return [event, fn];
    };
    const subs = [
      on('match:begin', 'match:begin'),
      on('chapter:event', 'chapter:event'),
      on('turn:begin', 'turn:begin'),
      on('turn:resolution', 'turn:resolution'),
      on('match:end', 'match:end'),
    ];
    const approved = () => dispatch({ type: 'approved' });
    const removed = () => dispatch({ type: 'removed' });
    const ended = () => dispatch({ type: 'ended' });
    socket.on('join:approved', approved);
    socket.on('student:removed', removed);
    socket.on('session:ended', ended);

    // School wifi blip: the socket reconnects → re-attach and re-sync the screen.
    const onReconnect = async () => {
      const s = stateRef.current;
      if (!s.studentId || !s.joinCode) return;
      const res = await emitAck('student:rejoin', { joinCode: s.joinCode, studentId: s.studentId });
      if (res.ok) dispatch({ type: 'sync', sync: res.sync });
    };
    socket.io.on('reconnect', onReconnect);

    return () => {
      for (const [event, fn] of subs) socket.off(event, fn);
      socket.off('join:approved', approved);
      socket.off('student:removed', removed);
      socket.off('session:ended', ended);
      socket.io.off('reconnect', onReconnect);
    };
  }, []);

  const { screen } = state;
  return (
    <div className="app student-app">
      {screen === 'title' && <TitleScreen onStart={() => dispatch({ type: 'ui', patch: { screen: 'join' } })} onHow={() => dispatch({ type: 'ui', patch: { screen: 'how' } })} />}
      {screen === 'how' && <HowToPlay onBack={() => dispatch({ type: 'ui', patch: { screen: 'title' } })} />}
      {screen === 'join' && <JoinForm state={state} dispatch={dispatch} />}
      {screen === 'side_pick' && <SidePick state={state} dispatch={dispatch} />}
      {screen === 'waiting_approval' && (
        <WaitCard title="Hold tight!" text="Your teacher is checking names. Your campaign begins in a moment." />
      )}
      {screen === 'briefing' && state.side && (
        <WaitCard title={BRIEFING[state.side].title} text={BRIEFING[state.side].text} />
      )}
      {screen === 'match' && state.match && <MatchView state={state} dispatch={dispatch} />}
      {screen === 'result' && state.matchEnd && <ResultScreen state={state} dispatch={dispatch} />}
      {screen === 'ended' && (
        <WaitCard title="Session ended" text={state.endedMessage}>
          <button className="btn" onClick={() => dispatch({ type: 'ui', patch: { ...initialState, screen: 'title' } })}>
            Back to the title screen
          </button>
        </WaitCard>
      )}
      <footer className="app-footer">Made for 8th Grade U.S. History · TEKS 8.17A, 8.15C, 8.21B, 8.20A</footer>
    </div>
  );
}

/* ---------------- small screens ---------------- */

function TitleScreen({ onStart, onHow }) {
  return (
    <div className="card title-screen">
      <Art name="title_hero.webp" alt="A colonial print shop at dusk, the press mid-run, fresh essays hanging to dry" className="hero-art" />
      <h1 className="game-title">Ratify It!</h1>
      <p className="tagline">Two sides. One Constitution. Nine states decide.</p>
      <p className="title-blurb">
        Pick <b>Federalist</b> or <b>Anti-Federalist</b> and ride the 1787–88
        ratification circuit. At every stop a crowd voices a real worry — play
        the right argument card and win them over. Both sides can win. Both
        sides can hit 100%. Play it again as the other side.
      </p>
      <div className="btn-col">
        <button className="btn big" onClick={onStart}>Join your class</button>
        <button className="btn secondary" onClick={onHow}>How to play</button>
      </div>
    </div>
  );
}

function HowToPlay({ onBack }) {
  return (
    <div className="card how-screen">
      <h2>How to play</h2>
      <ol className="how-list">
        <li><b>Join with your class code</b> and your first name.</li>
        <li><b>Pick a side</b> — Federalist or Anti-Federalist.</li>
        <li><b>Ride the circuit</b>: Philadelphia, Massachusetts, Virginia &amp; New York, and the Final Word. At every stop, a crowd shares a real worry.</li>
        <li><b>Play a card.</b> Three arguments are fanned at the bottom. Tap one to look closer, tap again (or press Play) to argue it.</li>
        <li><b>Watch two meters:</b> Convinced (the crowd) and Press (the newspaper war). The right card raises both. The wrong card costs you Convinced.</li>
      </ol>
      <div className="note">
        <b>Meters versus accuracy.</b> Convinced and Press are drama.
        <b> Accuracy measures whether you matched the real argument to the real
        worry.</b> Both sides can reach 100% — both campaigns' best arguments
        ended up inside the Constitution.
      </div>
      <h3>Words to know (tap them in the game)</h3>
      <ul className="how-list vocab-list">
        <li><VocabText text="To ratify something is to officially approve it." /></li>
        <li><VocabText text="Federal means about the national government, not the states." /></li>
        <li><VocabText text="Civil discourse means arguing hard about ideas while still respecting the other side." /></li>
        <li><VocabText text="An amendment is an official change made to the Constitution." /></li>
      </ul>
      <button className="btn" onClick={onBack}>Back</button>
    </div>
  );
}

function JoinForm({ state, dispatch }) {
  const set = (patch) => dispatch({ type: 'ui', patch });
  const ready = state.joinCode.length === 6 && state.name.trim().length >= 2;

  return (
    <div className="card join-screen">
      <h2>Join your class</h2>
      <p className="muted">The ratification fight is about to start. Ready?</p>
      <label htmlFor="join-code">Class code</label>
      <input
        id="join-code" inputMode="numeric" autoComplete="off" maxLength={6}
        placeholder="6-digit code" value={state.joinCode}
        onChange={(e) => set({ joinCode: e.target.value.replace(/\D/g, '') })}
      />
      <label htmlFor="join-name">Your first name</label>
      <input
        id="join-name" maxLength={20} placeholder="e.g. Ana R." value={state.name}
        onChange={(e) => set({ name: e.target.value })}
      />

      <p className="err" role="alert">{state.error}</p>
      <div className="btn-col">
        <button className="btn big" disabled={!ready} onClick={() => set({ screen: 'side_pick', error: '' })}>
          Continue
        </button>
        <button className="btn ghost" onClick={() => set({ screen: 'title', error: '' })}>Back</button>
      </div>
    </div>
  );
}

function SidePick({ state, dispatch }) {
  const busyRef = useRef(false);
  const set = (patch) => dispatch({ type: 'ui', patch });

  async function pick(side) {
    if (busyRef.current) return;
    busyRef.current = true;
    set({ error: '' });
    const res = await emitAck('student:join', {
      joinCode: state.joinCode.trim(),
      nickname: state.name.trim(),
      mode: 'solo',
      nation: side,
    });
    busyRef.current = false;
    if (!res.ok) return set({ error: errorText(res.error) });
    dispatch({ type: 'ui', patch: { side } });
    dispatch({ type: 'joined', studentId: res.studentId, approved: res.approved });
  }

  return (
    <div className="card draw-screen">
      <h2>Choose your side</h2>
      <p className="muted">Every stop is the same circuit — but your side's worries, cards, and story are all its own.</p>
      <div className="side-grid">
        {SIDES.map((s) => (
          <button key={s.key} type="button" className={`side-card side-${s.key}`} onClick={() => pick(s.key)}>
            <Art name={s.image} alt={s.name} className="side-art" />
            <div className="side-name">{s.name}</div>
            <div className="side-motto">“{s.motto}”</div>
            <p className="side-blurb">{s.blurb}</p>
          </button>
        ))}
      </div>
      <p className="err" role="alert">{state.error}</p>
      <button className="btn ghost" onClick={() => dispatch({ type: 'ui', patch: { screen: 'join' } })}>Back</button>
    </div>
  );
}

function WaitCard({ title, text, children }) {
  return (
    <div className="card wait-card">
      <div className="pulse-dot" aria-hidden="true" />
      <h2>{title}</h2>
      <p>{text}</p>
      {children}
    </div>
  );
}

export { SIDE_LABEL };
