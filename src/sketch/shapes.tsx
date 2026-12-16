import type { ReactNode } from "react";
import { arrow, box, cloud, hachure, line, oval, type Point } from "./rough.ts";

export type Tone = "ink" | "muted" | "blue" | "green" | "yellow" | "orange" | "violet" | "red";

function classes(...names: Array<string | false | undefined>): string {
  return names.filter(Boolean).join(" ");
}

export function Box({
  x,
  y,
  w,
  h,
  tone = "ink",
  fill = "none",
  radius,
  live = false,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  tone?: Tone;
  fill?: "none" | "solid" | "hachure";
  radius?: number;
  live?: boolean;
}) {
  return (
    <g className={classes("sk", tone, live && "live")}>
      {fill === "hachure" && <path className="sk-hachure" d={hachure(x, y, w, h)} />}
      <path
        className={classes("sk-stroke", fill === "solid" && "sk-solid")}
        d={box(x, y, w, h, radius)}
      />
    </g>
  );
}

export function Cloud({
  x,
  y,
  w,
  h,
  tone = "ink",
  live = false,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  tone?: Tone;
  live?: boolean;
}) {
  return (
    <g className={classes("sk", tone, live && "live")}>
      <path className="sk-stroke sk-solid" d={cloud(x, y, w, h)} />
    </g>
  );
}

export function Line({ from, to, tone = "ink" }: { from: Point; to: Point; tone?: Tone }) {
  return (
    <g className={classes("sk", tone)}>
      <path className="sk-stroke" d={line(from, to)} />
    </g>
  );
}

export function Oval({
  cx,
  cy,
  rx,
  ry = rx,
  tone = "ink",
}: {
  cx: number;
  cy: number;
  rx: number;
  ry?: number;
  tone?: Tone;
}) {
  return (
    <g className={classes("sk", tone)}>
      <path className="sk-stroke" d={oval(cx, cy, rx, ry)} />
    </g>
  );
}

export function Text({
  x,
  y,
  size = 17,
  anchor = "start",
  tone = "ink",
  live = false,
  children,
}: {
  x: number;
  y: number;
  size?: number;
  anchor?: "start" | "middle" | "end";
  tone?: Tone;
  live?: boolean;
  children: ReactNode;
}) {
  return (
    <text
      className={classes("sk sk-text", tone, live && "live")}
      x={x}
      y={y}
      fontSize={size}
      textAnchor={anchor}
    >
      {children}
    </text>
  );
}

export type ArrowState = "live" | "past";

// The state of an arrow that is first drawn at the earliest of `steps` and is
// the one to look at during each of them.
export function arrowAt(step: number, ...steps: number[]): ArrowState | null {
  if (step < Math.min(...steps)) {
    return null;
  }
  return steps.includes(step) ? "live" : "past";
}

export function Arrow({
  from,
  to,
  bend,
  state,
}: {
  from: Point;
  to: Point;
  bend?: number;
  state: ArrowState | null;
}) {
  if (state === null) {
    return null;
  }
  const { shaft, head } = arrow(from, to, bend);
  return (
    <g className={classes("sk sk-arrow", state)}>
      <path className="sk-stroke sk-draw" pathLength={1} d={shaft} />
      <path className="sk-stroke sk-head" d={head} />
    </g>
  );
}

export function Check({ x, y }: { x: number; y: number }) {
  return (
    <g className="sk green sk-mark sk-pop">
      <path className="sk-stroke" d={line([x - 8, y], [x - 2, y + 7])} />
      <path className="sk-stroke" d={line([x - 2, y + 7], [x + 9, y - 8])} />
    </g>
  );
}

// An agent. Its head is 28 wide and starts at y + 7.
export function Robot({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <Line from={[x + 14, y]} to={[x + 14, y + 7]} tone="orange" />
      <Oval cx={x + 14} cy={y - 3} rx={2.6} tone="orange" />
      <Box x={x} y={y + 7} w={28} h={21} radius={6} tone="orange" fill="solid" />
      <Oval cx={x + 9} cy={y + 17} rx={2.2} />
      <Oval cx={x + 19} cy={y + 17} rx={2.2} />
    </g>
  );
}

// A browser window. Its content starts at y + 30.
export function Page({
  x,
  y,
  w,
  h,
  live,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  live: boolean;
  children: ReactNode;
}) {
  return (
    <g>
      <Box x={x} y={y} w={w} h={h} live={live} />
      <Line from={[x + 2, y + 30]} to={[x + w - 2, y + 30]} />
      {[18, 34, 50].map((dx) => (
        <Oval key={dx} cx={x + dx} cy={y + 15} rx={4.5} tone="muted" />
      ))}
      <Text x={x + w - 14} y={y + 21} size={15} anchor="end" tone="muted">
        a page
      </Text>
      {children}
    </g>
  );
}

export type Entry = {
  kind: "command" | "event";
  name: string;
  at: number;
  note?: string;
};

// One row of the log. A command has an outlined C and an event a filled E.
export function Row({
  entry,
  x,
  y,
  w,
  h,
  step,
}: {
  entry: Entry;
  x: number;
  y: number;
  w: number;
  h: number;
  step: number;
}) {
  if (step < entry.at) {
    return null;
  }
  const system = entry.name.startsWith("stelis.");
  // The events Stelis appends about a command stay in the background.
  const quiet = system && entry.kind === "event";
  const tag = h - 16;
  return (
    <g className="sk-pop">
      <Box x={x} y={y} w={w} h={h} radius={8} tone={quiet ? "muted" : "ink"} live={step === entry.at} />
      <Box
        x={x + 8}
        y={y + 8}
        w={tag}
        h={tag}
        radius={5}
        tone={entry.kind === "event" ? "green" : "yellow"}
        fill={entry.kind === "event" ? "solid" : "none"}
      />
      <Text x={x + 8 + tag / 2} y={y + h / 2 + 5.5} size={16} anchor="middle">
        {entry.kind === "event" ? "E" : "C"}
      </Text>
      <Text x={x + tag + 18} y={y + h / 2 + 5.5} size={system ? 15 : 17} tone={quiet ? "muted" : "ink"}>
        {entry.name}
      </Text>
      {entry.note !== undefined && (
        <Text x={x + w - 10} y={y + h / 2 + 5} size={14} anchor="end" tone="muted">
          {entry.note}
        </Text>
      )}
    </g>
  );
}
