import type { CSSProperties } from "react";
import styles from "./Snowfall.module.css";

type Kind = "round" | "classic" | "crystal";
type Range = readonly [min: number, max: number];

interface Layer {
  name: "back" | "middle" | "front";
  count: number; // half of these are hidden on small screens
  size: Record<Kind, Range>; // px
  opacity: Range;
  fall: Range; // seconds from top to bottom
  drift: Range; // px the wave carries a flake to each side
  turn: Range; // degrees turned during one fall
  sparkles: number; // how many detailed flakes glint now and then
}

// Painted in this order, so nearer flakes pass over farther ones
const LAYERS: Layer[] = [
  {
    name: "back",
    count: 16,
    size: { round: [2, 3.5], classic: [8, 10], crystal: [8, 11] },
    opacity: [0.35, 0.55],
    fall: [24, 32],
    drift: [10, 20],
    turn: [40, 120],
    sparkles: 0,
  },
  {
    name: "middle",
    count: 12,
    size: { round: [3.5, 5], classic: [12, 15], crystal: [14, 17] },
    opacity: [0.55, 0.8],
    fall: [16, 22],
    drift: [18, 34],
    turn: [90, 220],
    sparkles: 2,
  },
  {
    name: "front",
    count: 8,
    size: { round: [5, 7], classic: [18, 22], crystal: [21, 26] },
    opacity: [0.8, 0.95],
    fall: [11, 15],
    drift: [28, 48],
    turn: [120, 280],
    sparkles: 3,
  },
];

const KINDS: Kind[] = ["crystal", "round", "classic"];

// Seeded random numbers (mulberry32): natural looking, but the markup is the same on every render
function createRandom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const random = createRandom(2512);
const pick = ([min, max]: Range) => +(min + (max - min) * random()).toFixed(2);

const layers = LAYERS.map((layer) => {
  let sparklesLeft = layer.sparkles;
  const offset = random();
  const flakes = Array.from({ length: layer.count }, (_, i) => {
    const kind = KINDS[i % KINDS.length];
    const fall = pick(layer.fall);
    const sway = pick([5, 9]);
    const sparkle = kind !== "round" && sparklesLeft > 0;
    if (sparkle) sparklesLeft -= 1;
    return {
      kind,
      sparkle,
      style: {
        // Golden-ratio steps spread the flakes evenly: random positions alone would clump
        "--x": `${(((offset + i * 0.618) % 1) * 98 + 1).toFixed(2)}%`,
        "--size": `${pick(layer.size[kind])}px`,
        "--opacity": pick(layer.opacity),
        "--fall": `${fall}s`,
        "--fall-delay": `${(-fall * ((offset + i * 0.7549) % 1)).toFixed(2)}s`,
        "--sway": `${sway}s`,
        "--sway-delay": `${(-2 * sway * random()).toFixed(2)}s`,
        "--drift": `${pick(layer.drift)}px`,
        "--turn": `${random() < 0.5 ? "-" : ""}${pick(layer.turn)}deg`,
        ...(sparkle && { "--glint": `${pick([7, 11])}s`, "--glint-delay": `${-pick([0, 11])}s` }),
      } as CSSProperties,
    };
  });
  return { name: layer.name, flakes };
});

// One arm of each shape on a 24x24 grid, pointing up from the centre; repeated every 60 degrees
const ARMS = {
  classic: "M12 12V1.8M8.6 3.2 12 6.6l3.4-3.4",
  // Stem, diamond tip, side branches and one side of the inner hexagon
  crystal: "M12 12V5.2M12 .9l1.3 2.1L12 5.2 10.7 3zM9.7 5.9 12 7.7l2.3-1.8M12 9l2.6 1.5",
};

function FlakeSymbol({ name }: { name: keyof typeof ARMS }) {
  const arms = [0, 60, 120, 180, 240, 300].map((angle) => (
    <path key={angle} d={ARMS[name]} transform={`rotate(${angle} 12 12)`} />
  ));
  return (
    <symbol id={`snow-${name}`} viewBox="0 0 24 24">
      <g className={`${styles.edge} ${styles[name]}`}>{arms}</g>
      <g className={`${styles.ice} ${styles[name]}`}>{arms}</g>
    </symbol>
  );
}

/** Decorative Christmas snowfall over the whole viewport. CSS only: ships no client JavaScript. */
export function Snowfall() {
  return (
    <div className={styles.snow} aria-hidden="true" data-snowfall="">
      {layers.map(({ name, flakes }) => (
        <div key={name} className={styles[name]} data-layer={name}>
          {flakes.map(({ kind, sparkle, style }, i) => (
            <span key={i} className={styles.flake} style={style} data-kind={kind}>
              {kind === "round" ? (
                <span className={styles.round} />
              ) : (
                <svg className={styles.shape} focusable="false">
                  <use href={`#snow-${kind}`} />
                </svg>
              )}
              {sparkle && <span className={styles.glint} />}
            </span>
          ))}
        </div>
      ))}
      <svg className={styles.defs} width="0" height="0" focusable="false">
        <FlakeSymbol name="classic" />
        <FlakeSymbol name="crystal" />
      </svg>
    </div>
  );
}
