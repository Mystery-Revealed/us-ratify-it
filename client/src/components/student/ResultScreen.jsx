// ResultScreen.jsx — the ending, styled as a period front-page headline
// (typography only — double rule lines, a serif display face, a dateline
// kicker — never an actual parchment/newsprint UI surface; Common Standards
// §2 keeps that texture INSIDE the illustration, never the page's skin).
// Then: accuracy (the grade that matters), the meters' final state (drama),
// and the debrief naming what really happened — closing on civil discourse
// for both sides.

import { Art } from '../../services/assets.jsx';
import VocabText from './VocabText.jsx';

const TIER_CLASS = { ratified: 'win', narrow: 'mid', no: 'low' };
const SIDE_LABEL = { federalist: 'Federalist', antifederalist: 'Anti-Federalist' };
const SIDE_ART = { federalist: 'side_federalist.webp', antifederalist: 'side_antifederalist.webp' };
const DATELINE = { federalist: 'PHILADELPHIA TO NEW YORK · 1787–1788', antifederalist: 'PHILADELPHIA TO NEW YORK · 1787–1788' };

export default function ResultScreen({ state, dispatch }) {
  const end = state.matchEnd;
  const you = end.you;
  const ending = you.ending;
  const side = end.yourSide;
  const tier = TIER_CLASS[ending.key] || 'mid';

  return (
    <div className="card result-screen">
      <div className="event-kicker">{SIDE_LABEL[side] || side} campaign</div>

      <div className={`front-page ${tier}`}>
        <div className="front-page-dateline">{DATELINE[side] || DATELINE.federalist}</div>
        <h1 className="front-page-headline">{ending.title}</h1>
        <div className="front-page-rule" />
      </div>

      <Art name={SIDE_ART[side] || 'title_hero.webp'} alt={`The ${SIDE_LABEL[side] || side} campaign`} className="result-art" />

      <div className={`ending-block ${tier}`}>
        <p>{ending.text}</p>
      </div>

      <div className="score-block" aria-label="Convinced and Press, final state">
        <div className="score-head">
          <span className="score-title">🗣️ Convinced, final</span>
          <span className="score-num">{you.meters?.convinced ?? 0}<span className="muted"> / 100</span></span>
        </div>
        <span className="score-bar-track">
          <span className={`score-bar ${tier}`} style={{ width: `${Math.min(100, you.meters?.convinced ?? 0)}%` }} />
        </span>
        <div className="meter-final-row">
          <span className="meter-final">📰 Press, final: <b>{you.meters?.press ?? 0}</b></span>
        </div>
      </div>

      <div className="accuracy-block">
        <div className="accuracy-number">{you.accuracy}%</div>
        <div>
          <b>Your accuracy — the score your teacher sees.</b>
          <p>How well you matched the real argument to each real worry. Convinced and Press are drama — accuracy is about knowing the history, not the crowd's mood.</p>
        </div>
      </div>

      <div className="debrief">
        <h3>What really happened</h3>
        <p><VocabText text={you.debrief} /></p>
      </div>

      <div className="btn-col">
        <button className="btn big" onClick={() => dispatch({ type: 'play-again' })}>
          Play again — try the other side
        </button>
      </div>
    </div>
  );
}
