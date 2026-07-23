# Ratify It! Federalist vs. Anti-Federalist Showdown

**Unit 3 · 8th Grade U.S. History · TEKS 8.17A, 8.15C, 8.21B, 8.20A**

A debate duel over the 1787–88 ratification fight. The student picks a side —
**Federalist or Anti-Federalist** — and rides the ratification circuit:
Philadelphia (3 worries) → Massachusetts (2) → Virginia & New York (2) →
the Final Word (1) = **8 graded actions**. At every stop a crowd voices a
real worry; three argument cards are fanned at the bottom — tap one to look
closer, tap again (or press Play) to argue it. The right card raises
**Convinced** 🗣️ (rendered as a crowd silhouette filling with steel blue) and
**Press** 📰; the wrong card costs Convinced.

**The finale is the whole lesson.** Both campaigns can reach 100% accuracy —
both sides' best arguments ended up inside the real Constitution — but the
top ending, *"Ratified!"*, is reachable only by playing the **Bill of Rights
promise** at the final stop. A Federalist who nails seven worries and then
picks "strength alone, no promises" lands "A Narrow Thing," not "Ratified!"
— exactly how the real ratification fight was won.

Built on the shared U.S. History Socket.IO engine (server-authoritative, solo
mode), extended to support **variable-length chapters**: the shared step-game
factory used to assume exactly two steps per chapter everywhere; it now
derives chapter boundaries from each phase's own step count, so this game's
uneven 3/2/2/1 circuit (and any future irregular one) just works. The
extension lives in `server/src/games/_stepGame.js` and is fully generic —
every existing two-step-per-chapter game keeps behaving exactly as before.

## Run it

```bash
npm install        # installs server/ and client/ via postinstall
npm test           # server test suite (both hands' answer keys + the finale gate)
npm run build      # builds the React client into client/dist
npm start          # serves game + Teacher Command Center on :4000
```

- Student game: `http://localhost:4000`
- Teacher Command Center: `http://localhost:4000/#teacher`

## What's specific to this game

- **Adapter:** `server/src/games/usRatifyIt.js` + `usRatifyIt.content.js` (the
  answer key) + `usRatifyIt.copy.js` (scene-setting prose, kept separate so
  polish passes can never drift the grading). Variant solo, no branch — two
  FULLY different hands (unlike Patriot/Loyalist's shared-prompt design),
  sharing only the 3/2/2/1 circuit shape, which the engine validates at
  startup so the two hands can never silently desync in length or shape.
- **Meters are drama, accuracy is the grade.** Right = 1, partial = 0.5,
  wrong = 0, server-side; accuracy = points ÷ 8 × 100. Convinced/Press never
  factor into the grade — only into the ending's flavor.
- **The finale gate:** Convinced clamps at 100 before the last stop, and the
  finale's own effects (+15 / −5 / −10 or −15) mean only the Bill-of-Rights
  card can land at 96+. `RATIFIED_MIN = 96` in `usRatifyIt.js` encodes this;
  `server/test/content.test.js` pins it directly, including the case of a
  perfect run everywhere else that still misses the top ending.
- **Vocabulary bubbles:** ratify, federal, civil discourse, and amendment are
  underlined on first use with a tap-for-plain-words bubble. "federal" is
  matched only when NOT followed by "ist," so it never mis-fires inside
  "Federalist"/"Anti-Federalist."
- **Command Center:** class accuracy grouped **by side** (spec's dashboard
  requirement) plus a per-stop accuracy row aggregated **across both sides**,
  so a teacher can spot which stop to reteach regardless of who picked what.

## Sensitivity (spec §11)

Both-sides humanity is the point: neither Federalist nor Anti-Federalist is
a villain, and both debriefs credit both sides' arguments landing in the
final Constitution. The pants-satire beat (Henry mocked as too suspicious to
wear new pants) is printed history about *tone* — the joke costs Convinced
on both hands, because mockery lost crowds and arguments won them. Jefferson
stays a named sympathizer, never an on-stage debater.

Session data lives in server memory only; the teacher's PDF is the only
record that survives. Deploy shape: one Render web service (see
`render.yaml`), embedded in Wix — same workflow as the companion U.S. History
games.

*Companion to Philadelphia 1787, Two Rebellions, Rights Defender, and the
Unit 3 apps.*
