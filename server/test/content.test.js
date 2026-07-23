// content.test.js — verifies BOTH campaigns' answer keys against the build
// spec (§4) and the spec's §10 checklist: the 3/2/2/1 circuit, the exact
// verdict/effect keys, the Bill-of-Rights bargain at F4/A8, the finale gate
// ("reject everything" can never reach the top ending), and the meters-are-
// drama / accuracy-is-the-grade divergence.
import test from 'node:test';
import assert from 'node:assert/strict';
import game, { phasesFor, RATIFIED_MIN, NARROW_MIN, endingFor } from '../src/games/usRatifyIt.js';
import { getGame } from '../src/games/index.js';
import { COPY } from '../src/games/usRatifyIt.copy.js';

const SIDES = ['federalist', 'antifederalist'];
const stepsOf = (side) => phasesFor(side).flatMap((p) => p.steps);

// Drive a full solo run, choosing per-step via `pick(step, i) -> real choice`.
// Returns the side-state after the last action plus every resolution.
function run(side, pick) {
  const state = game.initMatch({ mode: 'solo', soloSide: side });
  const ss = state.sides[side];
  const steps = stepsOf(side);
  const results = [];
  for (let i = 0; i < game.totalActions; i++) {
    game.chapterEvent(state, side);
    const choice = pick(steps[i], i);
    const realIndex = steps[i].choices.indexOf(choice);
    const presented = ss.shuffles[i].indexOf(realIndex);
    const res = game.resolve(state, side, { kind: 'decision', choiceIndex: presented });
    assert.ok(!res.error, `step ${i}: ${res.error}`);
    results.push(res);
  }
  return { state, ss, results, report: game.report(state).perSide[side] };
}

const byVerdict = (verdict) => (step) => step.choices.find((c) => c.verdict === verdict) ||
  step.choices.find((c) => c.verdict === 'wrong'); // steps with no partial fall back to wrong

test('registered: us-ratify-it, 8 actions, 4 stops, two sides, no rival', () => {
  assert.equal(getGame('us-ratify-it'), game);
  assert.equal(game.totalActions, 8);
  assert.equal(game.chapterCount, 4);
  assert.deepEqual(game.sides, SIDES);
  assert.deepEqual(game.modes, ['solo']);
  assert.equal(game.soloRival, false);
});

test('both campaigns ride the same 3/2/2/1 circuit with 3 cards per worry, exactly one right', () => {
  for (const side of SIDES) {
    const phases = phasesFor(side);
    assert.deepEqual(phases.map((p) => p.steps.length), [3, 2, 2, 1], `${side} stop shape`);
    assert.deepEqual(phases.map((p) => p.title),
      ['Philadelphia', 'Massachusetts', 'Virginia & New York', 'The Final Word']);
    for (const [i, step] of stepsOf(side).entries()) {
      assert.equal(step.choices.length, 3, `${side} step ${i} has 3 cards`);
      assert.equal(step.choices.filter((c) => c.verdict === 'right').length, 1,
        `${side} step ${i} has exactly one right card`);
      assert.ok(step.choices.filter((c) => c.verdict === 'partial').length <= 1,
        `${side} step ${i} has at most one partial card`);
      assert.ok(step.prompt && step.speaker, `${side} step ${i} has a voiced worry`);
      for (const c of step.choices) {
        assert.ok(c.label.length > 3 && c.feedback.length > 3, `${side} step ${i} card text present`);
        assert.equal(typeof c.effects.convinced, 'number');
        assert.equal(typeof c.effects.press, 'number');
        assert.ok(c.effects.press >= 0, 'Press never drops — wrong cards drop Convinced (spec §3)');
        if (c.verdict === 'wrong') assert.ok(c.effects.convinced < 0, 'wrong cards drop Convinced');
      }
    }
  }
});

test('the Bill-of-Rights bargain is the key on both sides (spec §10: F4-A and A8-A)', () => {
  const f4 = stepsOf('federalist')[3];
  const f4Right = f4.choices.find((c) => c.verdict === 'right');
  assert.match(f4Right.label, /bill of rights.*promise/i, 'F4-A promises the bill of rights');
  assert.match(f4Right.feedback, /Massachusetts Compromise/, 'F4-A names the Compromise');
  assert.equal(f4Right.effects.convinced, 15, 'the promise is the campaign\'s strongest mid-game card');

  const a8 = stepsOf('antifederalist')[7];
  const a8Right = a8.choices.find((c) => c.verdict === 'right');
  assert.match(a8Right.label, /deal.*first ten amendments/i, 'A8-A takes the deal');
  assert.match(a8Right.feedback, /Bill of Rights 1791/, 'A8-A lands the real outcome');
  const a8Reject = a8.choices.find((c) => c.label.startsWith('Reject'));
  assert.equal(a8Reject.verdict, 'wrong');
  assert.equal(a8Reject.effects.convinced, -15);
});

test('prompts never leak the key: choices ship as plain labels', () => {
  for (const side of SIDES) {
    const state = game.initMatch({ mode: 'solo', soloSide: side });
    game.chapterEvent(state, side);
    const prompt = game.currentPrompt(state, side);
    assert.equal(prompt.kind, 'decision');
    assert.equal(prompt.choices.length, 3);
    for (const c of prompt.choices) assert.equal(typeof c, 'string', 'labels only — no verdicts/effects/feedback');
    assert.ok(prompt.speaker, 'the crowd card is voiced');
    assert.equal(prompt.chapterSteps, 3, 'Philadelphia declares 3 worries');
    assert.equal(prompt.stepInChapter, 0);
    assert.equal(prompt.seconds, null, 'no timer in this game');
  }
});

test('all-right = 100%, Convinced 100, "Ratified!" — on BOTH sides (spec: both can hit 100%)', () => {
  for (const side of SIDES) {
    const { ss, report } = run(side, byVerdict('right'));
    assert.equal(report.accuracy, 100, `${side} accuracy`);
    assert.equal(ss.meters.convinced, 100, `${side} convinced clamped at 100`);
    assert.equal(report.ending.key, 'ratified', `${side} top ending`);
    assert.equal(report.ending.title, 'Ratified!');
  }
});

test('all-wrong = 0% and "The Convention Says No" on both sides', () => {
  for (const side of SIDES) {
    const { ss, report } = run(side, (step) => step.choices.find((c) => c.verdict === 'wrong'));
    assert.equal(report.accuracy, 0, `${side} accuracy`);
    assert.equal(report.ending.key, 'no', `${side} bottom ending`);
    assert.ok(ss.meters.convinced < NARROW_MIN);
    assert.equal(ss.meters.press, 50, 'Press stalls but never drops');
  }
});

test('THE FINALE GATE: a perfect campaign that fumbles the finale cannot reach "Ratified!"', () => {
  for (const side of SIDES) {
    // Perfect through the circuit, then each non-right finale card:
    for (const finaleVerdict of ['partial', 'wrong']) {
      const { ss, report } = run(side, (step, i) =>
        i < 7 ? step.choices.find((c) => c.verdict === 'right')
              : step.choices.find((c) => c.verdict === finaleVerdict));
      assert.ok(ss.meters.convinced < RATIFIED_MIN,
        `${side}: convinced ${ss.meters.convinced} stays under the top tier after a ${finaleVerdict} finale`);
      assert.notEqual(report.ending.key, 'ratified',
        `${side}: only the Bill-of-Rights play seals the top ending`);
      assert.ok(report.accuracy >= 88, 'even though the grade stays high — drama ≠ grade');
    }
  }
});

test('the top ending forgives an early partial — it gates on the FINALE, not perfection', () => {
  for (const side of SIDES) {
    const { report } = run(side, (step, i) => {
      if (i === 0) return step.choices.find((c) => c.verdict === 'partial') || step.choices.find((c) => c.verdict === 'right');
      return step.choices.find((c) => c.verdict === 'right');
    });
    assert.equal(report.ending.key, 'ratified', `${side}: a strong-not-perfect campaign + the promise still ratifies`);
    assert.ok(report.accuracy < 100);
  }
});

test('divergence (spec §10): Convinced can sit mid-tier while accuracy is high', () => {
  const { ss, report } = run('federalist', (step, i) =>
    i < 7 ? step.choices.find((c) => c.verdict === 'right')
          : step.choices.find((c) => c.verdict === 'partial'));
  assert.equal(report.accuracy, 94, '7 rights + 1 partial = 7.5/8');
  assert.equal(ss.meters.convinced, 95, 'one point shy of the gate');
  assert.equal(report.ending.key, 'narrow');
});

test('a timed-out / null submission grades wrong and teaches the real answer', () => {
  const state = game.initMatch({ mode: 'solo', soloSide: 'federalist' });
  game.chapterEvent(state, 'federalist');
  const res = game.resolve(state, 'federalist', { kind: 'decision', choiceIndex: null });
  assert.equal(res.verdict, 'wrong');
  assert.match(res.feedback, /Shays/, 'feedback names the right card (F1-A)');
});

test('stops advance at 3/5/7/8 — the variable-chapter map in the wild', () => {
  const { results } = run('federalist', byVerdict('right'));
  assert.deepEqual(results.map((r) => r.chapterDone), [false, false, true, false, true, false, true, true]);
  const { results: aResults } = run('antifederalist', byVerdict('right'));
  assert.deepEqual(aResults.map((r) => r.chapterDone), [false, false, true, false, true, false, true, true]);
});

test('endings and debriefs are side-specific and land the history', () => {
  const fTop = endingFor(100, 100, { convinced: 100, press: 100 }, 'federalist');
  const aTop = endingFor(100, 100, { convinced: 100, press: 100 }, 'antifederalist');
  assert.equal(fTop.title, aTop.title, 'same tier titles');
  assert.notEqual(fTop.text, aTop.text, 'different stories per side');
  assert.match(fTop.text, /New Hampshire/, 'Federalist win names the ninth vote');
  assert.match(aTop.text, /first ten amendments/, 'Anti-Federalist win names the amendments');

  for (const side of SIDES) {
    const d = COPY.debriefs[side];
    assert.match(d, /Hamilton, Madison, and Jay/, `${side} debrief names the Papers' authors`);
    assert.match(d, /once opposed a bill of rights|first opposed a bill of rights/, `${side} debrief has Madison's turn`);
    assert.match(d, /1791/, `${side} debrief dates the Bill of Rights`);
    assert.match(d, /argued hard, in public/, `${side} debrief lands on civil discourse`);
  }
});

test('meta ships everything the client screens need', () => {
  assert.ok(game.meta.meters.convinced && game.meta.meters.press);
  assert.deepEqual(Object.keys(game.meta.sides), SIDES);
  for (const side of SIDES) {
    assert.ok(game.meta.sides[side].name && game.meta.sides[side].motto && game.meta.sides[side].blurb);
    assert.ok(game.meta.sides[side].image.endsWith('.webp'));
    assert.ok(game.meta.briefings[side].includes('Convinced'), 'briefing names the meters');
  }
  assert.equal(game.meta.stops.length, 4);
  assert.equal(game.meta.chapters.length, 4, 'per-stop accuracy row labels');
  assert.equal(Object.keys(game.meta.vocab).length, 4, 'ratify / federal / civil discourse / amendment');
});

test('reading-level guard: no student-facing sentence runs past ~28 words', () => {
  const tooLong = [];
  const check = (text, where) => {
    for (const s of String(text).split(/(?<=[.!?])\s+/)) {
      if (s.split(/\s+/).length > 28) tooLong.push(`${where}: ${s}`);
    }
  };
  for (const side of SIDES) {
    for (const [i, step] of stepsOf(side).entries()) {
      check(step.prompt, `${side} ${i} prompt`);
      step.choices.forEach((c, j) => { check(c.label, `${side} ${i}.${j} label`); check(c.feedback, `${side} ${i}.${j} feedback`); });
    }
    phasesFor(side).forEach((p, i) => check(p.event, `${side} stop ${i} event`));
    Object.values(COPY.endings[side]).forEach((e, i) => check(e.text, `${side} ending ${i}`));
    check(COPY.debriefs[side], `${side} debrief`);
    check(COPY.briefings[side], `${side} briefing`);
  }
  assert.deepEqual(tooLong, [], 'flagged sentences (Common Standards §3)');
});
