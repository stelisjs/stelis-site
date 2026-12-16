import { useEffect, useRef, useState, type ReactNode } from "react";
import { Device } from "./Device.tsx";
import { EventLog } from "./Happening.tsx";
import { LaptopScreen } from "./Laptop.tsx";
import { cn } from "./lib/utils.ts";
import { OnlineScreen } from "./Online.tsx";
import { PhoneScreen } from "./Phone.tsx";
import type { Place, State } from "./story.ts";

type Rect = { x: number; y: number; w: number; h: number };
type View = { x: number; y: number; k: number };
type Size = { w: number; h: number };

const LABEL = 22;
const MARGIN = 36;
const GRID = 28;
const GLIDE = "700ms cubic-bezier(0.22, 1, 0.36, 1)";

const log: Rect = { x: 890, y: 201, w: 400, h: 480 };

const parts: Record<Place, Rect> = {
  online: { x: 0, y: 0, w: 760, h: 490 },
  laptop: { x: 0, y: 552, w: 760, h: 330 },
  phone: { x: 1420, y: 112, w: 320, h: 658 },
};

const wires: Record<Place, { d: string; ends: Array<[number, number]> }> = {
  online: {
    d: "M 760 245 C 830 245 820 341 890 341",
    ends: [[760, 245], [890, 341]],
  },
  laptop: {
    d: "M 760 717 C 830 717 820 541 890 541",
    ends: [[760, 717], [890, 541]],
  },
  phone: { d: "M 1420 441 L 1290 441", ends: [[1420, 441], [1290, 441]] },
};

const places = Object.keys(parts) as Place[];

const framed: Record<Place, Place[]> = {
  online: ["online", "laptop"],
  laptop: ["online", "laptop"],
  phone: ["phone"],
};

// The card and the bar float over the stage, so a frame is fitted beside them.
const clear = { left: 16, top: 16, right: 352, bottom: 84 };

function frameOf(place: Place | null): Rect {
  const rects =
    place === null
      ? [log, ...Object.values(parts)]
      : [log, ...framed[place].map((each) => parts[each])];
  const left = Math.min(...rects.map((rect) => rect.x)) - MARGIN;
  const top = Math.min(...rects.map((rect) => rect.y)) - LABEL - MARGIN;
  const right = Math.max(...rects.map((rect) => rect.x + rect.w)) + MARGIN;
  const bottom = Math.max(...rects.map((rect) => rect.y + rect.h)) + MARGIN;
  return { x: left, y: top, w: right - left, h: bottom - top };
}

function fit(frame: Rect, size: Size): View {
  const w = size.w - clear.left - clear.right;
  const h = size.h - clear.top - clear.bottom;
  const k = Math.min(w / frame.w, h / frame.h, 1.5);
  return {
    k,
    x: clear.left + (w - frame.w * k) / 2 - frame.x * k,
    y: clear.top + (h - frame.h * k) / 2 - frame.y * k,
  };
}

function scrollsInside(target: EventTarget | null, stage: Element, delta: number): boolean {
  let node = target instanceof Element ? target : null;
  while (node !== null && node !== stage) {
    const room = node.scrollHeight - node.clientHeight;
    if (room > 1 && getComputedStyle(node).overflowY === "auto") {
      return delta < 0 ? node.scrollTop > 0 : node.scrollTop < room - 1;
    }
    node = node.parentElement;
  }
  return false;
}

function Node({ rect, children }: { rect: Rect; children: ReactNode }) {
  return (
    <div
      className="absolute flex cursor-default flex-col"
      style={{
        left: rect.x,
        top: rect.y - LABEL,
        width: rect.w,
        height: rect.h + LABEL,
      }}
    >
      {children}
    </div>
  );
}

export function Canvas({
  beat,
  place,
  whole,
  state,
  current,
  onGo,
}: {
  beat: number;
  place: Place | null;
  whole: boolean;
  state: State;
  current: ReadonlySet<string>;
  onGo: (key: string) => void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; from: View; moved: boolean } | null>(null);
  const [size, setSize] = useState<Size | null>(null);
  const [moved, setMoved] = useState<{ beat: number; whole: boolean; view: View } | null>(null);

  const own = moved !== null && moved.beat === beat && moved.whole === whole ? moved.view : null;
  const view = own ?? (size === null ? null : fit(frameOf(whole ? null : place), size));
  const glide = own === null;

  useEffect(() => {
    const element = stage.current;
    if (element === null) {
      return;
    }
    const observer = new ResizeObserver(() => {
      setSize({ w: element.clientWidth, h: element.clientHeight });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = stage.current;
    if (element === null || view === null) {
      return;
    }
    const from = view;
    function onWheel(event: WheelEvent) {
      if (element === null) {
        return;
      }
      const zoom = event.ctrlKey || event.metaKey;
      if (!zoom && scrollsInside(event.target, element, event.deltaY)) {
        return;
      }
      event.preventDefault();
      if (!zoom) {
        setMoved({ beat, whole, view: { k: from.k, x: from.x - event.deltaX, y: from.y - event.deltaY } });
        return;
      }
      const box = element.getBoundingClientRect();
      const px = event.clientX - box.left;
      const py = event.clientY - box.top;
      const k = Math.min(3, Math.max(0.25, from.k * Math.exp(-event.deltaY * 0.01)));
      const ratio = k / from.k;
      setMoved({
        beat,
        whole,
        view: { k, x: px - (px - from.x) * ratio, y: py - (py - from.y) * ratio },
      });
    }
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [beat, whole, view?.x, view?.y, view?.k]);

  return (
    <div
      ref={stage}
      className="absolute inset-0 cursor-grab touch-none overflow-hidden bg-neutral-200 select-none active:cursor-grabbing"
      style={
        view === null
          ? undefined
          : {
              backgroundImage: "radial-gradient(#00000026 1px, transparent 1.5px)",
              backgroundSize: `${GRID * view.k}px ${GRID * view.k}px`,
              backgroundPosition: `${view.x}px ${view.y}px`,
              transition: glide
                ? `background-size ${GLIDE}, background-position ${GLIDE}`
                : "none",
            }
      }
      onPointerDown={(event) => {
        if (event.button === 0 && view !== null) {
          drag.current = { x: event.clientX, y: event.clientY, from: view, moved: false };
        }
      }}
      onPointerMove={(event) => {
        const held = drag.current;
        if (held === null) {
          return;
        }
        const dx = event.clientX - held.x;
        const dy = event.clientY - held.y;
        if (!held.moved && Math.hypot(dx, dy) < 5) {
          return;
        }
        if (!held.moved) {
          held.moved = true;
          event.currentTarget.setPointerCapture(event.pointerId);
        }
        setMoved({ beat, whole, view: { k: held.from.k, x: held.from.x + dx, y: held.from.y + dy } });
      }}
      onPointerUp={() => {
        drag.current = null;
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
    >
      {view !== null && (
        <div
          className="absolute top-0 left-0 origin-top-left"
          style={{
            transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})`,
            transition: glide ? `transform ${GLIDE}` : "none",
          }}
        >
          <svg
            width="1"
            height="1"
            className="pointer-events-none absolute top-0 left-0 overflow-visible"
            aria-hidden
          >
            {places.map((each) => {
              const live = each === place;
              return (
                <g
                  key={each}
                  className={cn(
                    "transition-colors duration-500",
                    live ? "text-selected" : "text-neutral-400",
                  )}
                >
                  <path
                    d={wires[each].d}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={live ? 4 : 2}
                    strokeLinecap="round"
                    strokeDasharray={live ? undefined : "1 8"}
                  />
                  {wires[each].ends.map(([x, y]) => (
                    <circle
                      key={`${x} ${y}`}
                      cx={x}
                      cy={y}
                      r={live ? 7 : 5}
                      fill="currentColor"
                      stroke="#e5e5e5"
                      strokeWidth="2"
                    />
                  ))}
                </g>
              );
            })}
          </svg>

          <Node rect={parts.online}>
            <Device place="online" active={place === "online"} className="flex-1">
              <OnlineScreen state={state} active={place === "online"} />
            </Device>
          </Node>
          <Node rect={parts.laptop}>
            <Device place="laptop" active={place === "laptop"} className="flex-1">
              <LaptopScreen state={state} active={place === "laptop"} />
            </Device>
          </Node>
          <Node rect={parts.phone}>
            <Device place="phone" active={place === "phone"} className="flex-1">
              <PhoneScreen state={state} active={place === "phone"} />
            </Device>
          </Node>
          <div
            className="absolute"
            style={{ left: log.x, top: log.y, width: log.w, height: log.h }}
          >
            <EventLog log={state.log} current={current} onGo={onGo} />
          </div>
        </div>
      )}
    </div>
  );
}
