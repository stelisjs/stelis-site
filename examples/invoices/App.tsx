import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, ZoomIn } from "lucide-react";
import { Actions } from "./Actions.tsx";
import { Canvas, Node, around, type Rect } from "./Canvas.tsx";
import { cn } from "./lib/utils.ts";
import { LogPanel } from "./LogPanel.tsx";
import {
  approveStep,
  beatEnd,
  beats,
  entriesOf,
  fold,
  stepOf,
  type Route,
  type Viewer,
} from "./story.ts";
import { Window } from "./Window.tsx";

type View = "both" | Viewer;

const views: Array<{ id: View; label: string }> = [
  { id: "both", label: "Both" },
  { id: "emma", label: "Emma" },
  { id: "james", label: "James" },
];

const AUTOPLAY_MILLISECONDS = 3000;

const windows: Record<Viewer, Rect> = {
  emma: { x: 0, y: 0, w: 640, h: 760 },
  james: { x: 1280, y: 0, w: 640, h: 760 },
};

const logCard: Rect = { x: 760, y: 120, w: 400, h: 520 };

const wires: Record<Viewer, { d: string; ends: Array<[number, number]> }> = {
  emma: { d: "M 640 380 L 760 380", ends: [[640, 380], [760, 380]] },
  james: { d: "M 1280 380 L 1160 380", ends: [[1280, 380], [1160, 380]] },
};

const people: Viewer[] = ["emma", "james"];

const card =
  "flex items-center gap-1 rounded-2xl bg-neutral-900 p-2 text-neutral-100 shadow-2xl ring-1 ring-white/10";

const arrow =
  "flex size-9 shrink-0 items-center justify-center rounded-xl hover:bg-white/10 disabled:opacity-30";

function initialBeat(): number {
  const beat =
    Number(new URLSearchParams(location.search).get("step") ?? 1) - 1;
  return Number.isInteger(beat) && beat >= 0 && beat < beats.length ? beat : 0;
}

export function App() {
  const [beat, setBeat] = useState(initialBeat);
  const cursor = beatEnd(beat);
  const [chosen, setChosen] = useState<View | undefined>(undefined);
  const [autoplay, setAutoplay] = useState(false);
  const [zooming, setZooming] = useState(true);
  const [opened, setOpened] = useState<Partial<Record<Viewer, Route>>>({});

  const state = useMemo(() => fold(cursor), [cursor]);
  const last = beats.length - 1;

  function go(next: number) {
    setBeat(next);
    setOpened({});
    setChosen(undefined);

    history.replaceState(null, "", next === 0 ? location.pathname : `?step=${next + 1}`);
  }

  useEffect(() => {
    if (!autoplay) {
      return;
    }
    if (beat === last) {
      setAutoplay(false);
      return;
    }
    const timer = setTimeout(() => go(beat + 1), AUTOPLAY_MILLISECONDS);
    return () => clearTimeout(timer);
  }, [autoplay, beat]);

  function forward() {
    if (beat < last) {
      go(beat + 1);
    }
  }

  function back() {
    if (beat > 0) {
      go(beat - 1);
    }
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const field = event
        .composedPath()
        .find(
          (node): node is HTMLTextAreaElement | HTMLInputElement =>
            node instanceof HTMLTextAreaElement ||
            node instanceof HTMLInputElement,
        );
      if (field !== undefined && field.value !== "") {
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        forward();
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        back();
      }
    }
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  const acting = beats[beat]?.view ?? "both";
  const view = chosen ?? (zooming ? acting : "both");
  return (
    <div className="relative h-screen overflow-hidden bg-neutral-300">
      <Canvas
        beat={beat}
        focus={view}
        frame={around(
          view === "both"
            ? [logCard, windows.emma, windows.james]
            : [logCard, windows[view]],
        )}
        wires={people.map((viewer) => ({
          ...wires[viewer],
          live: acting === viewer,
        }))}
      >
        {people.map((viewer) => (
          <Node key={viewer} rect={windows[viewer]} live={acting === viewer}>
            <Window
              state={state}
              viewer={viewer}
              route={opened[viewer] ?? state.routes[viewer]}
              onRoute={(route) => setOpened({ ...opened, [viewer]: route })}
              onDrop={() => {
                if (beat === 0) {
                  go(1);
                }
              }}
              onApprove={() => {
                if (beat === approveStep - 1) {
                  go(approveStep);
                }
              }}
              cursor={cursor}
            />
          </Node>
        ))}
        <Node rect={logCard}>
          <LogPanel
            log={state.log}
            current={entriesOf(beat)}
            onGo={(key) => {
              const step = stepOf(key);
              if (step !== undefined && step !== beat) {
                go(step);
              }
            }}
          />
        </Node>
      </Canvas>
      <div className="fixed top-3 right-3 z-40 w-80">
        <Actions driver={beats[beat]?.driver ?? null} />
      </div>

      <div className="fixed inset-x-0 bottom-3 z-50 flex justify-center gap-2 px-3">
        <div className={card}>
          <button
            type="button"
            onClick={back}
            disabled={beat === 0}
            aria-label="Previous step"
            className={arrow}
          >
            <ChevronLeft className="size-4" />
          </button>
          <span className="min-w-14 text-center font-mono text-xs text-neutral-300">
            {beat + 1} / {last + 1}
          </span>
          <button
            type="button"
            onClick={forward}
            disabled={beat === last}
            aria-label="Next step"
            className={arrow}
          >
            <ChevronRight className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZooming(!zooming);
              setChosen(undefined);
            }}
            aria-label="Zoom to the acting part"
            aria-pressed={zooming}
            title={
              zooming
                ? "Keep the whole canvas in view"
                : "Zoom to the part that is acting"
            }
            className={cn(
              arrow,
              zooming && "bg-white text-neutral-900 hover:bg-neutral-200",
            )}
          >
            <ZoomIn className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => setAutoplay(!autoplay)}
            aria-label="Autoplay"
            aria-pressed={autoplay}
            title={autoplay ? "Stop autoplay" : "Go to the next step every few seconds"}
            className={cn(
              arrow,
              autoplay && "bg-white text-neutral-900 hover:bg-neutral-200",
            )}
          >
            {autoplay ? <Pause className="size-4" /> : <Play className="size-4" />}
          </button>
        </div>
        <div className={card}>
          <div className="flex rounded-lg bg-white/10 p-0.5 text-xs">
            {views.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setChosen(option.id)}
                className={cn(
                  "rounded-md px-2.5 py-1.5",
                  view === option.id && "bg-white text-neutral-900",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
