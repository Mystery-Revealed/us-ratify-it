// gamemanager.test.js — drives the manager the way socketHandlers does and
// inspects the emit instructions it returns. No sockets involved. Ratify It!
// is a variant-solo game (side pick, no branch, no AI rival), so these focus
// on the solo lifecycle, the SIDE pick + by-side class grouping, the per-stop
// accuracy row over uneven chapters, and the live-roster pushes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GameManager } from '../src/GameManager.js';
import game, { phasesFor } from '../src/games/usRatifyIt.js';

const PIN = '4242';
const stepsOf = (side) => phasesFor(side).flatMap((p) => p.steps);

function makeSession(manager, { requireApproval = false } = {}) {
  const res = manager.createSession({ pin: PIN, requireApproval });
  assert.ok(res.joinCode, 'session created');
  return res.joinCode;
}

function join(manager, joinCode, nickname, side = 'federalist') {
  const res = manager.joinStudent({ joinCode, nickname, mode: 'solo', nation: side });
  assert.ok(!res.error, `join failed: ${res.error}`);
  return res;
}

const studentEvents = (emits, studentId, name) =>
  emits.filter((e) => e.to.type === 'student' && e.to.studentId === studentId && (!name || e.event === name));
const eventsOf = (emits, name) => emits.filter((e) => e.event === name);

function liveSide(manager, joinCode, studentId) {
  const session = manager.registry.get(joinCode);
  const student = session.students.get(studentId);
  const match = session.matches.get(student.matchId);
  return { match, ss: match.gameState.sides[match.side] };
}

function playRight(manager, joinCode, studentId) {
  const { match } = liveSide(manager, joinCode, studentId);
  const move = game.aiMove(match.gameState, match.side);
  return manager.submitMove({ joinCode, studentId, move });
}

function playWrong(manager, joinCode, studentId) {
  const { match, ss } = liveSide(manager, joinCode, studentId);
  const steps = stepsOf(match.side);
  const step = steps[ss.cursor];
  const wrongReal = step.choices.findIndex((c) => c.verdict === 'wrong');
  const presented = ss.shuffles[ss.cursor].indexOf(wrongReal);
  return manager.submitMove({ joinCode, studentId, move: { kind: 'decision', choiceIndex: presented } });
}

function playAllRight(manager, joinCode, studentId) {
  let last;
  for (let i = 0; i < game.totalActions; i++) {
    last = playRight(manager, joinCode, studentId);
    assert.ok(!last.error, `action ${i}: ${last.error}`);
  }
  return last;
}

test('createSession rejects a bad PIN', () => {
  const manager = new GameManager();
  assert.equal(manager.createSession({ pin: 'abc' }).error, 'bad_pin');
  assert.equal(manager.createSession({ pin: '12345' }).error, 'bad_pin');
});

test('the default game is Ratify It!', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  assert.equal(manager.registry.get(joinCode).gameId, 'us-ratify-it');
});

test('teacher ops require the right PIN', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  assert.equal(manager.endSession({ joinCode, pin: '9999' }).error, 'bad_pin');
  assert.equal(manager.setApproval({ joinCode, pin: '0000', requireApproval: false }).error, 'bad_pin');
});

test('a student joins with a side, the match begins, and all-right earns 100% + "Ratified!"', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  const res = join(manager, joinCode, 'Ana', 'federalist');

  const begin = studentEvents(res.emits, res.studentId, 'match:begin');
  assert.equal(begin.length, 1, 'solo match begins on join');
  assert.equal(begin[0].payload.side, 'federalist');
  assert.equal(begin[0].payload.rivalMeters, null, 'no rival');
  assert.equal(begin[0].payload.chapterCount, 4, 'four stops');
  assert.ok(begin[0].payload.meta.sides.federalist, 'side meta ships');
  assert.deepEqual(begin[0].payload.meters, { convinced: 50, press: 50 });

  const firstEvent = studentEvents(res.emits, res.studentId, 'chapter:event')[0].payload;
  assert.equal(firstEvent.chapter.title, 'Philadelphia');
  assert.match(firstEvent.text, /Philadelphia/, 'the stop banner text ships');

  const last = playAllRight(manager, joinCode, res.studentId);
  const end = studentEvents(last.emits, res.studentId, 'match:end');
  assert.equal(end.length, 1, 'match ends after 8 actions');
  assert.equal(end[0].payload.you.accuracy, 100);
  assert.equal(end[0].payload.you.ending.key, 'ratified');
  assert.match(end[0].payload.you.debrief, /stronger charter/, 'civil-discourse lesson present');

  const roster = manager.roster(manager.registry.get(joinCode));
  assert.equal(roster.students[0].status, 'completed');
  assert.equal(roster.students[0].accuracy, 100);
});

test('the Anti-Federalist campaign runs the same circuit to its own debrief', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  const res = join(manager, joinCode, 'Bea', 'antifederalist');
  const last = playAllRight(manager, joinCode, res.studentId);
  const end = studentEvents(last.emits, res.studentId, 'match:end')[0].payload;
  assert.equal(end.you.accuracy, 100);
  assert.equal(end.you.ending.key, 'ratified');
  assert.match(end.you.debrief, /Patrick Henry and George Mason/);
});

test('the teacher\'s very first lobby:update already shows in_progress (shared-engine regression)', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  const res = join(manager, joinCode, 'Cam');
  const lobbyUpdates = eventsOf(res.emits, 'lobby:update');
  assert.equal(lobbyUpdates.length, 1, 'join emits exactly one roster snapshot');
  assert.equal(lobbyUpdates[0].payload.students[0].status, 'in_progress');
});

test('an unknown side falls back to a random valid one (odd cases never crash)', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  const res = manager.joinStudent({ joinCode, nickname: 'Kit', mode: 'solo', nation: 'monarchist' });
  assert.ok(!res.error);
  const begin = studentEvents(res.emits, res.studentId, 'match:begin')[0];
  assert.ok(game.sides.includes(begin.payload.side));
});

test('class accuracy groups by SIDE (spec §9: dashboard groups accuracy by side)', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  const a = join(manager, joinCode, 'Ana', 'federalist');
  const b = join(manager, joinCode, 'Ben', 'antifederalist');
  playAllRight(manager, joinCode, a.studentId);
  playAllRight(manager, joinCode, b.studentId);

  const roster = manager.roster(manager.registry.get(joinCode));
  assert.equal(roster.classAccuracy.federalist.count, 1);
  assert.equal(roster.classAccuracy.federalist.average, 100);
  assert.equal(roster.classAccuracy.antifederalist.count, 1);
  assert.equal(roster.classAccuracy.antifederalist.average, 100);
});

test('approval gate: a solo student waits, then starts on approve', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager, { requireApproval: true });
  const res = join(manager, joinCode, 'Mara');
  assert.equal(res.approved, false);
  assert.equal(studentEvents(res.emits, res.studentId, 'match:begin').length, 0);

  const ok = manager.approveStudent({ joinCode, pin: PIN, studentId: res.studentId });
  assert.equal(studentEvents(ok.emits, res.studentId, 'join:approved').length, 1);
  assert.equal(studentEvents(ok.emits, res.studentId, 'match:begin').length, 1);
});

test('a wrong-kind move is rejected', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  const res = join(manager, joinCode, 'Ana');
  const bad = manager.submitMove({ joinCode, studentId: res.studentId, move: { kind: 'multiSelect', choiceIndices: [0] } });
  assert.equal(bad.error, 'wrong_step_kind');
});

test('every graded action pushes a fresh roster — the per-stop row ticks DURING play', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  const res = join(manager, joinCode, 'Liv');

  const r = playRight(manager, joinCode, res.studentId);
  const updates = eventsOf(r.emits, 'lobby:update');
  assert.ok(updates.length >= 1, 'a move emits a lobby:update to the teacher');
  const roster = updates.at(-1).payload;
  assert.deepEqual(roster.chapterAccuracy[0], { count: 1, average: 100 },
    'the Philadelphia row already reflects the just-graded action');
});

test('the per-stop accuracy row buckets by the UNEVEN chapter map (3/2/2/1)', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  const res = join(manager, joinCode, 'Ana');

  // Philadelphia: right, right, wrong → 2/3 ≈ 67%. Then one right in Massachusetts.
  playRight(manager, joinCode, res.studentId);
  playRight(manager, joinCode, res.studentId);
  playWrong(manager, joinCode, res.studentId);
  playRight(manager, joinCode, res.studentId);

  const roster = manager.roster(manager.registry.get(joinCode));
  assert.equal(roster.meta.chapters.length, 4);
  assert.equal(roster.meta.chapters[0].title, 'Philadelphia');
  assert.equal(roster.chapterAccuracy.length, 4);
  assert.deepEqual(roster.chapterAccuracy[0], { count: 3, average: 67 }, 'stop 1 holds THREE actions');
  assert.deepEqual(roster.chapterAccuracy[1], { count: 1, average: 100 }, 'stop 2 has begun');
  assert.deepEqual(roster.chapterAccuracy[2], { count: 0, average: null }, 'untouched stops report no data');
});

test('the roster chapter counter follows the uneven map too', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  const res = join(manager, joinCode, 'Ana');
  playRight(manager, joinCode, res.studentId);
  playRight(manager, joinCode, res.studentId);
  let roster = manager.roster(manager.registry.get(joinCode));
  assert.equal(roster.matches[0].chapter, 1, 'two plays in, still stop 1');
  playRight(manager, joinCode, res.studentId);
  roster = manager.roster(manager.registry.get(joinCode));
  assert.equal(roster.matches[0].chapter, 2, 'third play closes Philadelphia');
});

test('rejoin returns a full snapshot of the live action', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  const res = join(manager, joinCode, 'Ana');
  playRight(manager, joinCode, res.studentId); // F1 done; F2 pending

  manager.markDisconnected({ joinCode, studentId: res.studentId });
  const back = manager.rejoinStudent({ joinCode, studentId: res.studentId });
  assert.ok(!back.error);
  assert.equal(back.sync.screen, 'match');
  assert.equal(back.sync.matchBegin.side, 'federalist');
  assert.equal(back.sync.turn.kind, 'decision');
  assert.ok(Array.isArray(back.sync.turn.choices) && back.sync.turn.choices.length === 3);
  assert.equal(back.sync.turn.stepInChapter, 1, 'resumes at worry 2 of 3');
});

test('end_session wipes the session from memory', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  join(manager, joinCode, 'Ana');
  const res = manager.endSession({ joinCode, pin: PIN });
  assert.ok(eventsOf(res.emits, 'session:ended').length >= 2, 'teacher + student notified');
  assert.equal(manager.registry.get(joinCode), undefined);
});

test('students cannot reach teacher data: report requires the PIN', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  assert.equal(manager.sessionReport({ joinCode, pin: '1111' }).error, 'bad_pin');
  assert.ok(manager.sessionReport({ joinCode, pin: PIN }).report);
});

// REGRESSION: the nickname filter used to substring-match mild words, so
// "Michelle" and "Shelly" tripped 'hell' and "Dickinson" tripped 'dick' — real
// students were told "Please pick a different name" and could not join at all.
test('ordinary student names are not rejected as profanity', () => {
  const manager = new GameManager();
  const joinCode = makeSession(manager);
  for (const name of ['Michelle', 'Shelly', 'Dickinson', 'Cassandra', 'Hellen', 'Damian']) {
    join(manager, joinCode, name); // join() asserts the server accepted it
  }
  // ...while the words the filter exists for are still refused.
  for (const bad of ['shit', 'Dick', 'hell']) {
    assert.throws(() => join(manager, joinCode, bad), /nickname_blocked/, `"${bad}" must still be blocked`);
  }
});
