// Hand-drawn paths in the manner of Excalidraw. Every shape is drawn twice with
// a little wobble, and the wobble is seeded by the shape's own coordinates, so
// a shape looks the same on every render.

export type Point = readonly [x: number, y: number];

type Random = () => number;

const WOBBLE = 1.8;

function random(seed: number): Random {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seedOf(...values: number[]): number {
  let hash = 2166136261;
  for (const value of values) {
    hash = Math.imul(hash ^ Math.round(value * 10), 16777619);
  }
  return hash >>> 0;
}

const n = (value: number) => Math.round(value * 10) / 10;
const at = ([x, y]: Point) => `${n(x)} ${n(y)}`;
const spread = (r: Random, size: number) => (r() * 2 - 1) * size;
const nudge = (r: Random, [x, y]: Point, size: number): Point => [
  x + spread(r, size),
  y + spread(r, size),
];

// A nearly straight stroke from the current point `a` to `b`.
function bowed(r: Random, a: Point, b: Point): string {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const wobble = Math.min(WOBBLE, Math.hypot(dx, dy) / 10);
  const split = 0.2 + r() * 0.2;
  const bowX = spread(r, (WOBBLE * dy) / 200);
  const bowY = spread(r, (WOBBLE * -dx) / 200);
  const control = (t: number): Point => [
    a[0] + dx * t + bowX + spread(r, wobble),
    a[1] + dy * t + bowY + spread(r, wobble),
  ];
  return `C${at(control(split))} ${at(control(split * 2))} ${at(b)}`;
}

function strokes(r: Random, a: Point, b: Point): string {
  const wobble = Math.min(WOBBLE, Math.hypot(b[0] - a[0], b[1] - a[1]) / 10);
  return [wobble, wobble / 2]
    .map((size) => {
      const start = nudge(r, a, size);
      return `M${at(start)} ${bowed(r, start, nudge(r, b, size))}`;
    })
    .join(" ");
}

export function line(a: Point, b: Point): string {
  return strokes(random(seedOf(...a, ...b)), a, b);
}

export function box(x: number, y: number, w: number, h: number, radius = 10): string {
  const r = random(seedOf(x, y, w, h));
  const q = Math.min(radius, w / 2, h / 2);
  const corners: Point[] = [
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x, y + h],
  ];
  return [WOBBLE, WOBBLE / 2]
    .map((size) => {
      const sides = corners.map((corner, index) => {
        const next = corners[(index + 1) % 4]!;
        const ux = Math.sign(next[0] - corner[0]) * q;
        const uy = Math.sign(next[1] - corner[1]) * q;
        return {
          from: nudge(r, [corner[0] + ux, corner[1] + uy], size),
          to: nudge(r, [next[0] - ux, next[1] - uy], size),
          corner: nudge(r, next, size / 2),
        };
      });
      const first = sides[0]!.from;
      const path = sides.map((side, index) => {
        const next = sides[index + 1]?.from ?? nudge(r, first, size);
        return `${bowed(r, side.from, side.to)} Q${at(side.corner)} ${at(next)}`;
      });
      return `M${at(first)} ${path.join(" ")}`;
    })
    .join(" ");
}

// Diagonal lines that fill a box, as Excalidraw's hachure fill does.
export function hachure(x: number, y: number, w: number, h: number, gap = 8): string {
  const r = random(seedOf(x, y, w, h, gap));
  const inset = 4;
  const left = x + inset;
  const top = y + inset;
  const right = x + w - inset;
  const bottom = y + h - inset;
  const lines: string[] = [];
  for (let c = left + top + gap; c < right + bottom - gap / 2; c += gap) {
    const from = Math.max(left, c - bottom);
    const to = Math.min(right, c - top);
    const start = nudge(r, [from, c - from], 1);
    lines.push(`M${at(start)} ${bowed(r, start, nudge(r, [to, c - to], 1))}`);
  }
  return lines.join(" ");
}

export function oval(cx: number, cy: number, rx: number, ry: number): string {
  const r = random(seedOf(cx, cy, rx, ry));
  const count = rx + ry < 16 ? 6 : 10;
  return [0.07, 0.035]
    .map((size) => {
      const turn = r() * Math.PI * 2;
      const points: Point[] = Array.from({ length: count }, (_, index) => {
        const angle = turn + (index / count) * Math.PI * 2;
        const scale = 1 + spread(r, size);
        return [cx + Math.cos(angle) * rx * scale, cy + Math.sin(angle) * ry * scale];
      });
      const point = (index: number) => points[(index + count) % count]!;
      const curves = points.map((_, index) => {
        const [before, from, to, after] = [
          point(index - 1),
          point(index),
          point(index + 1),
          point(index + 2),
        ];
        const c1: Point = [from[0] + (to[0] - before[0]) / 6, from[1] + (to[1] - before[1]) / 6];
        const c2: Point = [to[0] - (after[0] - from[0]) / 6, to[1] - (after[1] - from[1]) / 6];
        return `C${at(c1)} ${at(c2)} ${at(to)}`;
      });
      return `M${at(point(0))} ${curves.join(" ")}`;
    })
    .join(" ");
}

// A cloud that fills the box: five bumps over a nearly flat bottom.
export function cloud(x: number, y: number, w: number, h: number): string {
  const r = random(seedOf(x, y, w, h));
  const outline: Point[] = [
    [x + w * 0.17, y + h],
    [x + w * 0.08, y + h * 0.5],
    [x + w * 0.31, y + h * 0.2],
    [x + w * 0.64, y + h * 0.16],
    [x + w * 0.9, y + h * 0.5],
    [x + w * 0.84, y + h],
  ];
  return [WOBBLE, WOBBLE / 2]
    .map((size) => {
      const points = outline.map((point) => nudge(r, point, size));
      const first = points[0]!;
      const bumps = points.slice(1).map((point, index) => {
        const from = points[index]!;
        const chord = Math.hypot(point[0] - from[0], point[1] - from[1]);
        const radius = n(chord * (0.56 + r() * 0.06));
        return `A${radius} ${radius} 0 0 1 ${at(point)}`;
      });
      const bottom = bowed(r, points.at(-1)!, nudge(r, first, size));
      return `M${at(first)} ${bumps.join(" ")} ${bottom}`;
    })
    .join(" ");
}

// `bend` is how far the middle of the shaft sits to the left of the straight
// line from `a` to `b`, as seen when travelling along it.
export function arrow(a: Point, b: Point, bend = 0): { shaft: string; head: string } {
  const r = random(seedOf(...a, ...b, bend));
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const length = Math.hypot(dx, dy);
  const control: Point = [
    (a[0] + b[0]) / 2 + (dy / length) * bend * 2,
    (a[1] + b[1]) / 2 - (dx / length) * bend * 2,
  ];
  const wobble = Math.min(WOBBLE, length / 10);
  const shaft = [wobble, wobble / 2]
    .map((size) => {
      const start = nudge(r, a, size);
      const end = nudge(r, b, size / 2);
      return bend === 0
        ? `M${at(start)} ${bowed(r, start, end)}`
        : `M${at(start)} Q${at(nudge(r, control, size * 2))} ${at(end)}`;
    })
    .join(" ");

  const from = bend === 0 ? a : control;
  const angle = Math.atan2(b[1] - from[1], b[0] - from[0]);
  const size = Math.min(13, length / 3);
  const head = [-0.42, 0.42]
    .map((side) => {
      const back: Point = [
        b[0] - Math.cos(angle + side) * size,
        b[1] - Math.sin(angle + side) * size,
      ];
      return strokes(r, back, b);
    })
    .join(" ");
  return { shaft, head };
}
