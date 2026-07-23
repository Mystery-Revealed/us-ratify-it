// usRatifyIt.content.js — THE ANSWER KEY for "Ratify It! Federalist vs.
// Anti-Federalist Showdown" (Unit 3, spec §4). Two full 8-step hands, one per
// side, transcribed EXACTLY from the build spec: same verdicts (✅ right /
// ⚠️ partial / ❌ wrong), same Convinced effects, same feedback lines.
//
// This file is deliberately copy-free: the scene-setting text (stop banners,
// briefings, endings, debriefs) lives in usRatifyIt.copy.js so the answer key
// can never drift while prose is polished. Server-only — clients never see
// verdicts, effects, or feedback until the server grades a play (Common
// Standards §1).
//
// Shape notes:
// • STOPS is the shared circuit — both campaigns ride the same four stops with
//   the same step counts (3/2/2/1 = 8 graded actions, spec §3).
// • Each step: { id, speaker, prompt, choices[3] }, each choice
//   { label, verdict, convinced, feedback }. The adapter turns `convinced`
//   into meter effects and adds Press momentum by verdict.

export const SIDES = ['federalist', 'antifederalist'];

export const STOPS = [
  { id: 'philadelphia', title: 'Philadelphia', date: 'Fall 1787', image: 'stop_philadelphia.webp', steps: 3 },
  { id: 'massachusetts', title: 'Massachusetts', date: 'Winter 1788', image: 'stop_massachusetts.webp', steps: 2 },
  { id: 'virginia_ny', title: 'Virginia & New York', date: 'June 1788', image: 'stop_virginia_ny.webp', steps: 2 },
  { id: 'finale', title: 'The Final Word', date: 'Summer 1788', image: 'finale_ratified.webp', steps: 1 },
];

// ---------------------------------------------------------------------------
// Federalist campaign (spec §4.1) — convince crowds to ratify.
// ---------------------------------------------------------------------------

const FEDERALIST_STEPS = [
  {
    id: 'F1',
    speaker: 'A merchant',
    prompt: '“Why replace the Articles at all?”',
    choices: [
      { label: 'Shays’ Rebellion — the government couldn’t raise an army or a dollar to stop it.',
        verdict: 'right', convinced: 10,
        feedback: 'The deck’s strongest card — even Washington was alarmed.' },
      { label: 'Because Washington supports it.',
        verdict: 'partial', convinced: 5,
        feedback: 'A name, not a reason — but it moved crowds.' },
      { label: 'The states have too much freedom.',
        verdict: 'wrong', convinced: -10,
        feedback: 'You confirmed their worst fear.' },
    ],
  },
  {
    id: 'F2',
    speaker: 'A tradesman',
    prompt: '“Won’t your president become a king?”',
    choices: [
      { label: 'He’s checked: veto override, elections every four years, impeachment.',
        verdict: 'right', convinced: 10,
        feedback: 'Checks and balances — the Papers’ exact answer.' },
      { label: 'A strong single leader is what we need.',
        verdict: 'wrong', convinced: -10,
        feedback: 'To a crowd afraid of crowns?' },
      { label: 'Washington will be first — he refuses crowns.',
        verdict: 'partial', convinced: 5,
        feedback: 'The system, not the man, is the guarantee.' },
    ],
  },
  {
    id: 'F3',
    speaker: 'A farmer',
    prompt: '“What does this do for my grain crossing three states?”',
    choices: [
      { label: 'One trade rulebook, one national money — no more state tariffs or worthless bills.',
        verdict: 'right', convinced: 10,
        feedback: 'The commerce power — the Articles’ daily pain, fixed.' },
      { label: 'Trade will sort itself out.',
        verdict: 'wrong', convinced: -10,
        feedback: 'It hadn’t, for six years.' },
      { label: 'The government will buy your grain.',
        verdict: 'wrong', convinced: -10,
        feedback: 'Don’t invent powers — that’s their fear.' },
    ],
  },
  {
    id: 'F4',
    speaker: 'Massachusetts farmers, winter 1788',
    prompt: '“Where are our rights written down?”',
    choices: [
      { label: 'Ratify now, and a bill of rights comes immediately after — our promise.',
        verdict: 'right', convinced: 15,
        feedback: 'The Massachusetts Compromise — it unlocked state after state.' },
      { label: 'Unnecessary — the Constitution already limits power.',
        verdict: 'partial', convinced: 5,
        feedback: 'The official line — and it was losing. The promise won.' },
      { label: 'Rights lists are dangerous.',
        verdict: 'wrong', convinced: -10,
        feedback: 'Too clever for a cold hall of farmers.' },
    ],
  },
  {
    id: 'F5',
    speaker: 'A reader',
    prompt: '“Who is this ‘Publius’ signing these essays?”',
    choices: [
      { label: 'Hamilton, Madison, and Jay — the Federalist Papers.',
        verdict: 'right', convinced: 10,
        feedback: 'America’s most famous op-ed campaign.' },
      { label: 'An anonymous crank.',
        verdict: 'wrong', convinced: -10,
        feedback: 'You torched your side’s best writing.' },
      { label: 'Patrick Henry.',
        verdict: 'wrong', convinced: -10,
        feedback: 'Henry is the other team.' },
    ],
  },
  {
    id: 'F6',
    speaker: 'Patrick Henry',
    prompt: 'Henry thunders that he “smells a rat.” The Virginia hall waits for your answer.',
    choices: [
      { label: 'Answer point by point: powers are listed and limited; states keep the rest.',
        verdict: 'right', convinced: 10,
        feedback: 'Madison’s patient method carried Virginia by a whisker.' },
      { label: 'Mock him as a rube afraid of new pants.',
        verdict: 'wrong', convinced: -10,
        feedback: 'Real satire — but jokes don’t win conventions.' },
      { label: 'Virginia can’t afford to be left out.',
        verdict: 'partial', convinced: 5,
        feedback: 'Pressure isn’t persuasion.' },
    ],
  },
  {
    id: 'F7',
    speaker: 'A New Yorker',
    prompt: '“New Hampshire made nine — it’s law. Why do we matter?”',
    choices: [
      { label: 'Without Virginia and New York — their size and wealth — the nation can’t stand.',
        verdict: 'right', convinced: 10,
        feedback: 'Legal wasn’t yet workable.' },
      { label: 'It doesn’t. Stay out.',
        verdict: 'wrong', convinced: -15,
        feedback: 'Hamilton would faint.' },
      { label: 'Ratify or face invasion.',
        verdict: 'wrong', convinced: -15,
        feedback: 'Nobody threatened that.' },
    ],
  },
  {
    id: 'F8',
    speaker: 'The final crowd',
    prompt: 'The last hall is packed. One closing argument decides how your campaign is remembered.',
    choices: [
      { label: 'Union, order, trade — and our word: the bill of rights comes first.',
        verdict: 'right', convinced: 15,
        feedback: 'Strength plus promise ratified it.' },
      { label: 'Strength alone: no promises.',
        verdict: 'partial', convinced: -5,
        feedback: 'Where they tried this, conventions stalled.' },
      { label: 'Delay the vote.',
        verdict: 'wrong', convinced: -10,
        feedback: 'Momentum was your friend — Delaware said yes unanimously, December 1787.' },
    ],
  },
];

// ---------------------------------------------------------------------------
// Anti-Federalist campaign (spec §4.2) — no ratification without protection
// for rights.
// ---------------------------------------------------------------------------

const ANTIFEDERALIST_STEPS = [
  {
    id: 'A1',
    speaker: 'A merchant',
    prompt: '“The Articles are a disaster. Sign whatever they wrote!”',
    choices: [
      { label: 'Read it first. Find the page protecting your press, your worship, your jury. There is none.',
        verdict: 'right', convinced: 10,
        feedback: 'George Mason refused to sign over this.' },
      { label: 'The Articles are fine.',
        verdict: 'wrong', convinced: -10,
        feedback: 'After Shays, nobody claims that.' },
      { label: 'They met in secret — that condemns it.',
        verdict: 'partial', convinced: 5,
        feedback: 'Real complaint; suspicion isn’t protection.' },
    ],
  },
  {
    id: 'A2',
    speaker: 'A tradesman',
    prompt: '“They say the Constitution already limits power. Enough?”',
    choices: [
      { label: 'Then writing our rights down costs them nothing. Demand it in ink.',
        verdict: 'right', convinced: 10,
        feedback: 'The unanswerable move — they conceded it.' },
      { label: 'Federal power can never be trusted.',
        verdict: 'wrong', convinced: -10,
        feedback: 'Pure fear reads as wanting no country at all.' },
      { label: 'Limits written by the powerful protect the powerful.',
        verdict: 'partial', convinced: 5,
        feedback: 'Stirring — make the concrete ask.' },
    ],
  },
  {
    id: 'A3',
    speaker: 'A farmer',
    prompt: '“Can one distant government rule a country this big fairly?”',
    choices: [
      { label: 'A faraway capital will swallow your state’s voice — unless its powers are fenced in writing.',
        verdict: 'right', convinced: 10,
        feedback: 'The core argument, from Henry and Mason.' },
      { label: 'Yes, easily.',
        verdict: 'wrong', convinced: -10,
        feedback: 'Wrong hand — that’s the other side’s card.' },
      { label: 'No — keep thirteen separate countries.',
        verdict: 'wrong', convinced: -10,
        feedback: 'They wanted protection inside the union, not disunion.' },
    ],
  },
  {
    id: 'A4',
    speaker: 'Shays-country farmers',
    prompt: '“The courts took our farms. Why strengthen government?”',
    choices: [
      { label: 'Strong and fenced can both be true: demand jury trials and written rights as the price of your vote.',
        verdict: 'right', convinced: 15,
        feedback: 'Grievance turned into leverage — it got the promise.' },
      { label: 'Refuse everything — government is the enemy.',
        verdict: 'wrong', convinced: -10,
        feedback: 'Shays’ men wanted fairness, not chaos.' },
      { label: 'Move west; forget politics.',
        verdict: 'wrong', convinced: -10,
        feedback: 'An exit, not a strategy.' },
    ],
  },
  {
    id: 'A5',
    speaker: 'A reader',
    prompt: '“Who answers these clever Federalist Papers?”',
    choices: [
      { label: 'The Anti-Federalist Papers — our essays warning about unfenced power.',
        verdict: 'right', convinced: 10,
        feedback: 'The paper war’s other half.' },
      { label: 'No one; essays don’t matter.',
        verdict: 'wrong', convinced: -10,
        feedback: 'The paper war is half the battle.' },
      { label: 'We answer with boycotts.',
        verdict: 'wrong', convinced: -10,
        feedback: 'Wrong revolution — that was 1765.' },
    ],
  },
  {
    id: 'A6',
    speaker: 'James Madison',
    prompt: 'Madison calmly lists the Constitution’s limits. The Virginia hall turns to you.',
    choices: [
      { label: 'Grant his limits — then ask why men so sure of limits fear writing rights beneath them.',
        verdict: 'right', convinced: 10,
        feedback: 'Mason’s logic — Virginia’s price for yes became amendments.' },
      { label: 'Shout him down.',
        verdict: 'wrong', convinced: -10,
        feedback: 'Thunder alone didn’t work; thunder plus logic did.' },
      { label: 'Quote the pants joke back at them.',
        verdict: 'partial', convinced: 5,
        feedback: 'Fair play — but jokes don’t fence power.' },
    ],
  },
  {
    id: 'A7',
    speaker: 'A New Yorker',
    prompt: '“Nine states ratified. We lost. Why keep fighting?”',
    choices: [
      { label: 'They still need us — New York’s yes can carry conditions: demand the amendments.',
        verdict: 'right', convinced: 10,
        feedback: 'The holdouts spent their leverage on rights.' },
      { label: 'Secede from the union.',
        verdict: 'wrong', convinced: -15,
        feedback: 'Never the movement’s goal.' },
      { label: 'Riot until the vote is undone.',
        verdict: 'wrong', convinced: -15,
        feedback: 'Civil discourse is your legacy. Keep it.' },
    ],
  },
  {
    id: 'A8',
    speaker: 'The final crowd',
    prompt: 'The deal is on the table: ratification in exchange for an ironclad rights promise. What do you do?',
    choices: [
      { label: 'Take the deal — our demands become the first ten amendments.',
        verdict: 'right', convinced: 15,
        feedback: 'How it ended: ratified 1788, Bill of Rights 1791, Madison its champion. You didn’t stop the Constitution — you finished it.' },
      { label: 'Reject any deal; kill it entirely.',
        verdict: 'wrong', convinced: -15,
        feedback: 'North Carolina and Rhode Island held out — and joined anyway, the last in May 1790.' },
      { label: 'Demand a second convention.',
        verdict: 'partial', convinced: -5,
        feedback: 'Some wanted one. It never came; the deal did.' },
    ],
  },
];

export const CAMPAIGNS = {
  federalist: { steps: FEDERALIST_STEPS },
  antifederalist: { steps: ANTIFEDERALIST_STEPS },
};
