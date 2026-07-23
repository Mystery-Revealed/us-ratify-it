# "Ratify It! Federalist vs. Anti-Federalist Showdown" — Build Specification
### Unit 3 Game · 8th Grade U.S. History · The Beginning of the Nation — Articles of Confederation & the Constitution

**Purpose:** A build-ready spec to paste into Claude (Fable, Opus, Sonnet) to build, deploy on Render via GitHub, and embed in Wix. Shared engine, Command Center, and workflow — this covers what's unique.

> **Reading-level rule (everything the student sees):** 8th grade content at a **5th grade reading level** — short sentences, common words, hard terms defined on first use. Does not apply to this spec itself.

> **Data method:** the **shared Socket.IO engine, solo mode** (server-authoritative, in-memory sessions, no database). This game adds one adapter: `usRatifyIt.js`.

> **The design's engine:** a debate duel. The student picks a side — **Federalist or Anti-Federalist** — and rides the 1787–88 ratification circuit. At each stop a crowd voices a real worry; the right argument card against the right worry fills the Convinced meter. The Anti-Federalist campaign is fully won only by playing the **Bill of Rights promise** at the finale — exactly how ratification really happened.

---

## 1. Game at a Glance

| Field | Value |
|---|---|
| **Title** | Ratify It! Federalist vs. Anti-Federalist Showdown |
| **Unit** | 3 — The Beginning of the Nation (Articles → Constitution) |
| **TEKS** | 8.17A (the debate as civil discourse), 8.15C (Bill of Rights as the ratification bargain), 8.21B (compromise), 8.20A (Federalist Papers; Hamilton, Madison, Jay; Henry, Mason) |
| **Pick** | **Federalist or Anti-Federalist** — dashboard groups accuracy by side |
| **Type** | Solo argument card-battle — 3 stops + finale = **8 graded actions** |
| **Playtime** | 6–9 minutes; replay as the other side |
| **Platform / tracking** | Shared engine solo mode; per-side accuracy; session-only data |
| **Art style** | Semi-realistic / cinematic; taverns and presses, 1787–88 |

**One-sentence pitch:** Take the ratification fight on the road as a Federalist or an Anti-Federalist, matching real arguments to real fears — and discover the whole battle was settled by one promise: a Bill of Rights.

**Winning vs. accuracy.** Convinced is drama; **accuracy** grades matching the real argument to each worry. Both sides can hit 100% — both sides' best arguments ended up inside the Constitution.

---

## 2. Historical Content Bank

### 2.1 The two sides (the answer key's spine)
| | **Federalists** | **Anti-Federalists** |
|---|---|---|
| **Leaders** | Alexander Hamilton, James Madison (initially), John Jay | Patrick Henry, George Mason, Thomas Jefferson |
| **Central government** | Strong — for national stability and unity | Feared it would crush states' rights and liberty |
| **Bill of Rights** | Unnecessary — the Constitution already limits federal power | Demanded one to protect personal freedoms |
| **Paper war** | The *Federalist Papers* | The *Anti-Federalist Papers* |

### 2.2 Facts, dates, hooks
- Ratification needed **nine of thirteen** state conventions. **Delaware first** (December 7, 1787, unanimous); **New Hampshire ninth** (June 21, 1788) made it law.
- **Virginia and New York** were politically essential — without their size and wealth the new government would have struggled.
- **Massachusetts Compromise (February 1788):** a Bill of Rights promised right after ratification; later states copied the deal.
- **Madison's turn:** first opposed a bill of rights — then became its **chief advocate** (ratified 1791).
- **Last holdouts:** North Carolina (November 1789), Rhode Island (May 29, 1790).
- The debate was **civil discourse**, in print, and it improved the document. Humor flew: satire mocked one Anti-Federalist as too suspicious even to wear new pants, lest they constrain his "free-born members."

**Vocabulary:** **ratify** — officially approve; **federal** — national-level; **civil discourse** — arguing ideas hard while respecting the other side; **amendment** — an official change to the Constitution.

---

## 3. Core Mechanics

**Meters (0–100, start 50):** **Convinced** 🗣️ — crowd support for your goal; **Press** 📰 — newspaper-war momentum. Right cards raise both; wrong cards drop Convinced.

**Structure:** Stop 1 Philadelphia (3 worries) → Stop 2 Massachusetts (2) → Stop 3 Virginia & New York (2) → Finale (1) = **8 graded actions**, each: crowd card → play 1 of 3 argument cards → verdict + feedback → meters. Right = 1, partial = 0.5, wrong = 0, server-side; accuracy = points ÷ 8 × 100.

**Endings (Convinced tier + side):** *"Ratified!" / "A Narrow Thing" / "The Convention Says No."* Federalist debrief: New Hampshire's ninth vote makes it law — and the Massachusetts promise comes due as the 1791 Bill of Rights. Anti-Federalist debrief: you didn't stop the Constitution — you *improved* it; your demands became the first ten amendments. Both close on civil discourse: two sides argued hard, in public, and the country got a stronger charter.

---

## 4. Reference Content — the Answer Key (both campaigns)

Two full step lists: worry → cards **A/B/C** with verdict, Convinced effect, feedback (5th-grade voice).

### 4.1 Federalist campaign — convince crowds to ratify

**F1 · Merchant:** "Why replace the Articles at all?"
- **A) "Shays' Rebellion — the government couldn't raise an army or a dollar to stop it."** ✅ (+10). *"The deck's strongest card — even Washington was alarmed."*
- **B) "Because Washington supports it."** ⚠️ (+5). *"A name, not a reason — but it moved crowds."*
- **C) "The states have too much freedom."** ❌ (−10). *"You confirmed their worst fear."*

**F2 · Tradesman:** "Won't your president become a king?"
- **A) "He's checked: veto override, elections every four years, impeachment."** ✅ (+10). *"Checks and balances — the Papers' exact answer."*
- **B) "A strong single leader is what we need."** ❌ (−10). *"To a crowd afraid of crowns?"*
- **C) "Washington will be first — he refuses crowns."** ⚠️ (+5). *"The system, not the man, is the guarantee."*

**F3 · Farmer:** "What does this do for my grain crossing three states?"
- **A) "One trade rulebook, one national money — no more state tariffs or worthless bills."** ✅ (+10). *"The commerce power — the Articles' daily pain, fixed."*
- **B) "Trade will sort itself out."** ❌ (−10). *"It hadn't, for six years."*
- **C) "The government will buy your grain."** ❌ (−10). *"Don't invent powers — that's their fear."*

**F4 · Massachusetts, winter 1788:** "Where are our rights written down?"
- **A) "Ratify now, and a bill of rights comes immediately after — our promise."** ✅ (+15). *"The Massachusetts Compromise — it unlocked state after state."*
- **B) "Unnecessary — the Constitution already limits power."** ⚠️ (+5). *"The official line — and it was losing. The promise won."*
- **C) "Rights lists are dangerous."** ❌ (−10). *"Too clever for a cold hall of farmers."*

**F5 · Reader:** "Who is this 'Publius' signing these essays?"
- **A) "Hamilton, Madison, and Jay — the Federalist Papers."** ✅ (+10). *"America's most famous op-ed campaign."*
- **B) "An anonymous crank."** ❌ (−10). *"You torched your side's best writing."*
- **C) "Patrick Henry."** ❌ (−10). *"Henry is the other team."*

**F6 · Virginia; Henry thunders he 'smells a rat':**
- **A) "Answer point by point: powers are listed and limited; states keep the rest."** ✅ (+10). *"Madison's patient method carried Virginia by a whisker."*
- **B) "Mock him as a rube afraid of new pants."** ❌ (−10). *"Real satire — but jokes don't win conventions."*
- **C) "Virginia can't afford to be left out."** ⚠️ (+5). *"Pressure isn't persuasion."*

**F7 · New Yorker:** "New Hampshire made nine — it's law. Why do we matter?"
- **A) "Without Virginia and New York — their size and wealth — the nation can't stand."** ✅ (+10). *"Legal wasn't yet workable."*
- **B) "It doesn't. Stay out."** ❌ (−15). *"Hamilton would faint."*
- **C) "Ratify or face invasion."** ❌ (−15). *"Nobody threatened that."*

**F8 · FINALE:**
- **A) "Union, order, trade — and our word: the bill of rights comes first."** ✅ (+15). *"Strength plus promise ratified it."*
- **B) "Strength alone: no promises."** ⚠️ (−5). *"Where they tried this, conventions stalled."*
- **C) "Delay the vote."** ❌ (−10). *"Momentum was your friend — Delaware said yes unanimously, December 1787."*

### 4.2 Anti-Federalist campaign — no ratification without protection for rights

**A1 · Merchant:** "The Articles are a disaster. Sign whatever they wrote!"
- **A) "Read it first. Find the page protecting your press, your worship, your jury. There is none."** ✅ (+10). *"George Mason refused to sign over this."*
- **B) "The Articles are fine."** ❌ (−10). *"After Shays, nobody claims that."*
- **C) "They met in secret — that condemns it."** ⚠️ (+5). *"Real complaint; suspicion isn't protection."*

**A2 · Tradesman:** "They say the Constitution already limits power. Enough?"
- **A) "Then writing our rights down costs them nothing. Demand it in ink."** ✅ (+10). *"The unanswerable move — they conceded it."*
- **B) "Federal power can never be trusted."** ❌ (−10). *"Pure fear reads as wanting no country at all."*
- **C) "Limits written by the powerful protect the powerful."** ⚠️ (+5). *"Stirring — make the concrete ask."*

**A3 · Farmer:** "Can one distant government rule a country this big fairly?"
- **A) "A faraway capital will swallow your state's voice — unless its powers are fenced in writing."** ✅ (+10). *"The core argument, from Henry and Mason."*
- **B) "Yes, easily."** ❌ (−10). *"Wrong hand — that's the other side's card."*
- **C) "No — keep thirteen separate countries."** ❌ (−10). *"They wanted protection inside the union, not disunion."*

**A4 · Shays-country farmers:** "The courts took our farms. Why strengthen government?"
- **A) "Strong and fenced can both be true: demand jury trials and written rights as the price of your vote."** ✅ (+15). *"Grievance turned into leverage — it got the promise."*
- **B) "Refuse everything — government is the enemy."** ❌ (−10). *"Shays' men wanted fairness, not chaos."*
- **C) "Move west; forget politics."** ❌ (−10). *"An exit, not a strategy."*

**A5 · Reader:** "Who answers these clever Federalist Papers?"
- **A) "The Anti-Federalist Papers — our essays warning about unfenced power."** ✅ (+10). *"The paper war's other half."*
- **B) "No one; essays don't matter."** ❌ (−10). *"The paper war is half the battle."*
- **C) "We answer with boycotts."** ❌ (−10). *"Wrong revolution — that was 1765."*

**A6 · Virginia; Madison calmly lists the limits:**
- **A) "Grant his limits — then ask why men so sure of limits fear writing rights beneath them."** ✅ (+10). *"Mason's logic — Virginia's price for yes became amendments."*
- **B) "Shout him down."** ❌ (−10). *"Thunder alone didn't work; thunder plus logic did."*
- **C) "Quote the pants joke back at them."** ⚠️ (+5). *"Fair play — but jokes don't fence power."*

**A7 · New Yorker:** "Nine states ratified. We lost. Why keep fighting?"
- **A) "They still need us — New York's yes can carry conditions: demand the amendments."** ✅ (+10). *"The holdouts spent their leverage on rights."*
- **B) "Secede from the union."** ❌ (−15). *"Never the movement's goal."*
- **C) "Riot until the vote is undone."** ❌ (−15). *"Civil discourse is your legacy. Keep it."*

**A8 · FINALE — the deal: ratification for an ironclad rights promise.**
- **A) "Take the deal — our demands become the first ten amendments."** ✅ (+15). *"How it ended: ratified 1788, Bill of Rights 1791, Madison its champion. You didn't stop the Constitution — you finished it."*
- **B) "Reject any deal; kill it entirely."** ❌ (−15). *"North Carolina and Rhode Island held out — and joined anyway, the last in May 1790."*
- **C) "Demand a second convention."** ⚠️ (−5). *"Some wanted one. It never came; the deal did."*

---

## 5. Screens & UI Flow

1. **Title:** printing press mid-run under navy dusk; "Choose Your Side."
2. **Side pick:** two banner cards — Federalist ("Publius") vs. Anti-Federalist ("Where are your rights?") — setting the engine variant.
3. **Stop loop:** stop banner (city + date) → crowd card with speech bubble → three-card hand fanned at bottom (tap to enlarge, tap to play) → verdict → feedback → meters. Convinced renders as a crowd silhouette filling with steel blue — the signature visual.
4. **Ending:** period front-page headline (newsprint *inside the illustration only*), debrief, accuracy, replay button.
- **Union Blue:** page `#F5F7FA`, cards white, navy `#1B2A4A` headers, wrong plays crimson `#B23A48`, finale seal brass gold `#C9A227`. **No tan/parchment UI surfaces.**

## 6. Engine Integration

- **Adapter:** `server/src/games/usRatifyIt.js` (`createStepGame`); `gameId: 'us-ratify-it'`, mode `solo`, **variants `federalist` | `antifederalist`**, `totalActions: 8`, meters `{ convinced: 50, press: 50 }`.
- Two full step lists (hands differ per side); register in `games/index.js`; repo `us-ratify-it`. All else stock; each play submits `{ choiceIndex }`.

## 7. Visual & Audio Assets (Higgsfield MCP)

**Art direction (prepend):** *Semi-realistic cinematic historical illustration, 1787–1788 America, cool light, taverns and town squares, dignified faces of many backgrounds. No text, no logos. 16:9.*

| # | Asset | Prompt sketch |
|---|---|---|
| 1 | Title / hero | "Colonial print shop at dusk, press mid-run, fresh essays, lantern light." |
| 2 | Side card — Federalist | "Three statesmen at a desk piled with essays, candlelit." |
| 3 | Side card — Anti-Federalist | "A fiery orator addressing a packed hall, listeners leaning in." |
| 4 | Stop 1 — Philadelphia | "Busy market street, merchants debating over a broadsheet." |
| 5 | Stop 2 — Massachusetts | "White meetinghouse in snow, farmers filing in to vote." |
| 6 | Stop 3 — Virginia/New York | "Grand convention hall, two galleries face to face." |
| 7 | Finale | "Crowd cheering outside a statehouse, church bells, dawn." |
| 8 | *(Optional)* ambience | Crowd murmur + press clatter, muted by default. |

## 8. Model Workflow

Standard order. Deltas: **Fable-heavy** — two 8-step hands (48 card texts + feedback) in two mutually respectful voices. **Opus-light** — stock dual-variant adapter. Sonnet: card-fan and crowd-fill meter.

## 9. Teacher Command Center

Standard. Grouping: **accuracy by side** — "Federalist — 14 students — 85% · Anti-Federalist — 11 — 78%." PDF: Students (Name · Side · Status · Accuracy %) + by-side table. Footer: `Made for 8th Grade U.S. History · TEKS 8.17A, 8.15C, 8.21B, 8.20A`.

## 10. Build Checklist & Test Plan (delta)

- [ ] Both hands' keys verified against Section 4; F4-A and A8-A both encode the Bill-of-Rights bargain
- [ ] Anti-Federalist perfect run requires the A8 deal — "reject everything" cannot reach the top ending
- [ ] All-right = 100%, all-wrong = 0%, both sides, server-side
- [ ] Convinced can sit mid-range while accuracy is high — divergence verified
- [ ] Both debriefs name the Papers' authors and Madison's turn; both land on civil discourse
- [ ] Palette check: newsprint only inside art; UI pure Union Blue
- [ ] Standard items: reading level, alt text, 360px, session-only data, PDF, end-session box

## 11. Teacher / Sensitivity Notes

Both-sides humanity is the point and the history holds it (Standards 10.6): neither side is a villain; the debrief credits both. The pants-satire beat is printed history about *tone* — mockery lost crowds, arguments won them. Jefferson stays a named sympathizer (per the unit source), not an on-stage debater.

---
*Companion to Philadelphia 1787, Two Rebellions, Rights Defender, and the Unit 3 apps. Shared engine (solo mode), Union Blue palette, same GitHub → Render → Wix workflow.*
