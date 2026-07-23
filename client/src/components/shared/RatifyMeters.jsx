// RatifyMeters.jsx — the two meters this game ever shows: Convinced 🗣️ and
// Press 📰 (spec §3). Convinced gets the SIGNATURE VISUAL (spec §5): a crowd
// silhouette that fills with steel blue as the meter rises. It's built from
// plain SVG shapes clipped with CSS clip-path — deliberately NOT a CSS
// mask-image, because mask-mode (luminance vs. alpha) is inconsistent enough
// across browsers that an inverted/blank crowd is a real risk; clip-path is a
// pure geometric reveal with no such ambiguity. The same person shapes render
// twice — a faint "empty crowd" track and a steel-blue "filled crowd" clipped
// from the bottom up by percent — so partial fills read as a crowd half-full
// of believers, not a bar chart wearing a costume.
//
// The number is ALWAYS shown alongside (color is never the only signal,
// Common Standards §8), and Press renders as a plain labeled bar underneath.

import { useEffect, useRef, useState, useId } from 'react';

// One "person": a circle head + a simple shoulders/body shape, in a 28x40 box.
function PersonSymbol({ id }) {
  return (
    <defs>
      <g id={id}>
        <circle cx="14" cy="9" r="9" />
        <path d="M14 20C5 20 0 26 0 33V40H28V33C28 26 23 20 14 20Z" />
      </g>
    </defs>
  );
}

// Three staggered rows bleeding off the left/right edges, so the crowd reads
// as continuous rather than a tidy grid. 23 people across viewBox 0 0 320 96.
const CROWD_BACK = [-8, 34, 76, 118, 160, 202, 244, 286];
const CROWD_MID = [13, 55, 97, 139, 181, 223, 265];
const CROWD_ROWS = [
  { y: 0, xs: CROWD_BACK },
  { y: 26, xs: CROWD_MID },
  { y: 52, xs: CROWD_BACK },
];

function CrowdPeople({ symbolId }) {
  return (
    <>
      <PersonSymbol id={symbolId} />
      {CROWD_ROWS.flatMap((row, ri) =>
        row.xs.map((x, ci) => <use key={`${ri}-${ci}`} href={`#${symbolId}`} x={x} y={row.y} />)
      )}
    </>
  );
}

export function CrowdMeter({ value, label = 'Convinced' }) {
  const uid = useId();
  const pct = Math.max(0, Math.min(100, Math.round(value ?? 0)));
  return (
    <div className="crowd-meter">
      <div className="crowd-meter-head">
        <span className="crowd-meter-label">🗣️ {label}</span>
        <span className="crowd-meter-value">{pct}<span className="muted">/100</span></span>
      </div>
      <div
        className="crowd-stage"
        role="meter" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100"
        aria-label={`${label}: ${pct} of 100`}
      >
        <svg className="crowd-track" viewBox="0 0 320 96" aria-hidden="true">
          <CrowdPeople symbolId={`${uid}-track`} />
        </svg>
        <svg
          className="crowd-fill" viewBox="0 0 320 96" aria-hidden="true"
          style={{ clipPath: `inset(${100 - pct}% 0 0 0)` }}
        >
          <CrowdPeople symbolId={`${uid}-fill`} />
        </svg>
      </div>
    </div>
  );
}

export function PressMeter({ value, label = 'Press' }) {
  const prev = useRef(value);
  const [delta, setDelta] = useState(null);
  useEffect(() => {
    const change = (value ?? 0) - (prev.current ?? value);
    prev.current = value;
    if (change !== 0) {
      setDelta(change);
      const t = setTimeout(() => setDelta(null), 2400);
      return () => clearTimeout(t);
    }
  }, [value]);

  const pct = Math.max(0, Math.min(100, value ?? 0));
  return (
    <div className="press-meter">
      <span className="press-icon" aria-hidden="true">📰</span>
      <span className="press-name">{label}</span>
      <div className="press-track" role="meter" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100" aria-label={`${label}: ${pct} of 100`}>
        <div className="press-fill" style={{ width: `${pct}%` }} />
      </div>
      <span className="press-value">{pct}</span>
      {delta != null && (
        <span className={`meter-delta ${delta > 0 ? 'up' : 'down'}`}>{delta > 0 ? `+${delta}` : delta}</span>
      )}
    </div>
  );
}

export default function RatifyMeters({ meters }) {
  if (!meters) return null;
  return (
    <div className="ratify-meters">
      <CrowdMeter value={meters.convinced} />
      <PressMeter value={meters.press} />
    </div>
  );
}
