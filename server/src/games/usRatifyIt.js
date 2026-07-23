// usRatifyIt.js — Unit 3 U.S. History adapter: "Ratify It! Federalist vs.
// Anti-Federalist Showdown" (SOLO, variant pick — NO branch). The student picks
// a SIDE — Federalist or Anti-Federalist — and rides the 1787–88 ratification
// circuit: Philadelphia (3 worries) → Massachusetts (2) → Virginia & New York
// (2) → Finale (1) = 8 graded actions (spec §3).
//
// THE ENGINE OF THE DESIGN (spec §0): a debate duel. At each stop a crowd
// voices a real worry; the right argument card against the right worry fills
// the Convinced meter. Unlike Patriot/Loyalist (same prompts, different keys),
// the two campaigns here have fully DIFFERENT hands — different worries and
// different cards — sharing only the circuit shape (3/2/2/1), which the
// step-game factory validates at startup.
//
// Meters are drama, accuracy is the grade (spec §3): Convinced 🗣️ is crowd
// support, Press 📰 is newspaper-war momentum, both starting at 50. Right = 1,
// partial = 0.5, wrong = 0, server-side; accuracy = points ÷ 8 × 100. Both
// sides can hit 100% — both sides' best arguments ended up in the Constitution.
//
// THE FINALE GATE (spec §10 checklist): the top ending, "Ratified!", must be
// reachable ONLY by playing the Bill-of-Rights promise at the finale — exactly
// how ratification really happened. The math that guarantees it lives at
// RATIFIED_MIN below.
//
// Reading level: 8th-grade content at a 5th-grade reading level (Common
// Standards §3). TEKS 8.17A, 8.15C, 8.21B, 8.20A.
//
// SENSITIVITY (spec §11): neither side is a villain; both debriefs credit both
// sides, and the whole game lands on civil discourse. The pants-satire beat is
// printed history about TONE — mockery loses crowds in both hands. Jefferson
// stays a named sympathizer, never an on-stage debater.

import { createStepGame } from './_stepGame.js';
import { SIDES, STOPS, CAMPAIGNS } from './usRatifyIt.content.js';
import { COPY } from './usRatifyIt.copy.js';

// ---------------------------------------------------------------------------
// Sides + meters (shipped to clients at match:begin — display info only)
// ---------------------------------------------------------------------------

export const SIDE_KEYS = SIDES; // ['federalist', 'antifederalist']

export const METERS = {
  convinced: { name: 'Convinced', icon: 'convinced', blurb: 'Crowd support for your goal — the crowd silhouette fills as you win them over.' },
  press: { name: 'Press', icon: 'press', blurb: 'Newspaper-war momentum — how loudly the printed essays carry your side.' },
};

export const START_METERS = { convinced: 50, press: 50 };

const SIDE_IMAGE = {
  federalist: 'side_federalist.webp',
  antifederalist: 'side_antifederalist.webp',
};

export const SIDE_META = Object.fromEntries(
  SIDE_KEYS.map((k) => [k, {
    key: k,
    name: COPY.sideCards[k].name,
    motto: COPY.sideCards[k].motto,
    image: SIDE_IMAGE[k],
    blurb: COPY.sideCards[k].blurb,
  }])
);

// ---------------------------------------------------------------------------
// Compile the answer key into engine steps. Convinced effects are the spec's
// exact numbers (§4); Press is momentum by verdict — "right cards raise both;
// wrong cards drop Convinced" (§3), so Press rises on right/partial and simply
// stalls on wrong.
// ---------------------------------------------------------------------------

const PRESS_BY_VERDICT = { right: 8, partial: 4, wrong: 0 };

function compileStep(step) {
  return {
    kind: 'decision',
    speaker: step.speaker,
    prompt: step.prompt,
    choices: step.choices.map((c) => ({
      label: c.label,
      verdict: c.verdict,
      effects: { convinced: c.convinced, press: PRESS_BY_VERDICT[c.verdict] },
      feedback: c.feedback,
    })),
  };
}

export function phasesFor(side) {
  const steps = CAMPAIGNS[side].steps.map(compileStep);
  let cursor = 0;
  return STOPS.map((stop, i) => {
    const chunk = steps.slice(cursor, cursor + stop.steps);
    cursor += stop.steps;
    return {
      title: stop.title,
      date: stop.date,
      image: stop.image,
      event: COPY.stops[side][i].event,
      steps: chunk,
    };
  });
}

// ---------------------------------------------------------------------------
// Endings (spec §3): Convinced tier + side. Score IS the Convinced meter.
//
// THE FINALE GATE, by construction: Convinced is clamped to 100 BEFORE the
// finale, and the finale's effects are +15 (✅ promise) / −5 (⚠) / −10 or −15
// (❌). So after the finale the ⚠ path tops out at 95 and every ❌ path at 90
// or less — only the ✅ Bill-of-Rights play can land at 96+. RATIFIED_MIN = 96
// therefore means "a strong campaign (entering the finale at 81+) sealed by
// the real promise" — on BOTH sides, "reject everything" and "no promises"
// mathematically cannot reach the top ending (spec §10 checklist).
// ---------------------------------------------------------------------------

export const RATIFIED_MIN = 96;
export const NARROW_MIN = 60;

export function meterScore(meters) {
  return meters.convinced || 0;
}

export function endingFor(score, accuracy, meters, variantKey) {
  const side = variantKey === 'antifederalist' ? 'antifederalist' : 'federalist';
  const tier = score >= RATIFIED_MIN ? 'ratified' : score >= NARROW_MIN ? 'narrow' : 'no';
  const e = COPY.endings[side][tier];
  return { key: tier, title: e.title, text: e.text };
}

export function debriefFor(side) {
  return COPY.debriefs[side] || '';
}

// ---------------------------------------------------------------------------

export default createStepGame({
  id: 'us-ratify-it',
  title: 'Ratify It! Federalist vs. Anti-Federalist Showdown',
  sides: SIDE_KEYS,             // the pick + the class grouping (dashboard by side)
  // variants default to `sides`; no branch, so startKeyFor/baseOf/pathOf are identity.
  modes: ['solo'],
  soloRival: false,             // one campaigner on the circuit — no AI rival
  startMeters: () => ({ ...START_METERS }),
  phasesFor,
  meta: {
    meters: METERS,             // no map layer
    sides: SIDE_META,
    stops: STOPS.map(({ id, title, date, image }) => ({ id, title, date, image })),
    vocab: COPY.vocab,
    tagline: COPY.tagline,
    briefings: COPY.briefings,
    chapters: STOPS.map((s) => ({ title: s.title, date: s.date })), // Command Center per-stop accuracy row
  },
  scoreMeters: meterScore,
  endingFor,
  debriefFor,
});
