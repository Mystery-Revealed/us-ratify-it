// VocabText.jsx — the tap-for-plain-words vocabulary layer (Common Standards
// §3). The four required terms — ratify, federal, civil discourse, amendment —
// are underlined and tappable wherever they appear; tapping reveals a
// 5th-grade-level definition.
//
// It underlines the FIRST occurrence of each distinct term within a given
// block of text (a plain, render-stable rule — no cross-render state to
// glitch). "federal" is matched only when NOT immediately followed by "ist" —
// this game's prose says "Federalist"/"Anti-Federalist" constantly, and that
// negative lookahead keeps the bubble from firing on the "Federal" prefix
// buried inside those proper nouns.

import { useState } from 'react';

// Plain-words definitions (spec §2.2, Fable copy), at a 5th grade reading level.
export const VOCAB = {
  ratify:            { term: 'ratify',           def: 'To officially approve something, like the Constitution.' },
  federal:           { term: 'federal',          def: 'About the national government, not the states.' },
  'civil discourse':  { term: 'civil discourse',  def: 'Arguing hard about ideas while still respecting the other side.' },
  amendment:         { term: 'amendment',         def: 'An official change made to the Constitution.' },
};

const PATTERNS = [
  { key: 'civil discourse', re: /civil discourse/i },
  { key: 'ratify', re: /ratif(?:y|ies|ied|ication)/i },
  { key: 'federal', re: /federal(?!ist)/i },
  { key: 'amendment', re: /amendments?/i },
];

const COMBINED = new RegExp(PATTERNS.map((p) => `(?:${p.re.source})`).join('|'), 'gi');

function keyForMatch(matched) {
  const lower = matched.toLowerCase();
  if (lower === 'civil discourse') return 'civil discourse';
  if (lower.startsWith('ratif')) return 'ratify';
  if (lower.startsWith('federal')) return 'federal';
  if (lower.startsWith('amendment')) return 'amendment';
  return null;
}

export default function VocabText({ text, className }) {
  if (!text) return null;
  const nodes = [];
  const usedKeys = new Set();
  let last = 0;
  let m;
  COMBINED.lastIndex = 0;
  while ((m = COMBINED.exec(text)) !== null) {
    const matched = m[0];
    const key = keyForMatch(matched);
    // Only the first occurrence of each distinct term in this block is a bubble.
    if (key && !usedKeys.has(key)) {
      usedKeys.add(key);
      if (m.index > last) nodes.push(text.slice(last, m.index));
      nodes.push(<VocabBubble key={`${key}-${m.index}`} matched={matched} entry={VOCAB[key]} />);
      last = m.index + matched.length;
    }
  }
  if (last < text.length) nodes.push(text.slice(last));
  return <span className={className}>{nodes}</span>;
}

function VocabBubble({ matched, entry }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="vocab-wrap">
      <button
        type="button"
        className="vocab-term"
        aria-expanded={open}
        title={entry.def}
        onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }}
      >
        {matched}
      </button>
      {open && (
        <span className="vocab-bubble" role="tooltip">
          <b>{entry.term}</b> — {entry.def}
          <button type="button" className="vocab-close" aria-label="Close" onClick={(e) => { e.stopPropagation(); setOpen(false); }}>×</button>
        </span>
      )}
    </span>
  );
}
