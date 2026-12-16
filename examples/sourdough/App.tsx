import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, ZoomIn } from "lucide-react";
import { Canvas } from "./Canvas.tsx";
import { Happening } from "./Happening.tsx";
import { cn } from "./lib/utils.ts";
import { beats, entriesOf, fold, stepOf } from "./story.ts";

const AUTOPLAY_MILLISECONDS = 3000;

const arrow =
  "flex size-9 shrink-0 items-center justify-center rounded-xl hover:bg-white/10 disabled:opacity-30";

function initialBeat(): number {
  const beat =
    Number(new URLSearchParams(location.search).get("step") ?? 1) - 1;
  return Number.isInteger(beat) && beat >= 0 && beat < beats.length ? beat : 0;
}

export function App() {
  const [beat, setBeat] = useState(initialBeat);
  const [autoplay, setAutoplay] = useState(false);
  const [zooming, setZooming] = useState(true);

  const state = useMemo(() => fold(beat), [beat]);
  const current = useMemo(() => entriesOf(beat), [beat]);
  const last = beats.length - 1;
  const shown = beats[beat] ?? { place: null, driver: null };

  function go(next: number) {
    setBeat(next);
    history.replaceState(
      null,
      "",
      next === 0 ? location.pathname : `?step=${next + 1}`,
    );
  }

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

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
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

  return (
    <div className="relative h-screen overflow-hidden bg-neutral-300">
      <Canvas
        beat={beat}
        place={shown.place}
        whole={!zooming}
        state={state}
        current={current}
        onGo={(key) => {
          const step = stepOf(key);
          if (step !== undefined && step !== beat) {
            go(step);
          }
        }}
      />
      <div className="fixed top-3 right-3 z-40 w-80">
        <Happening beat={shown} mood={state.mood} />
      </div>

      <div className="fixed inset-x-0 bottom-3 z-50 flex justify-center px-3">
        <div className="flex items-center gap-1 rounded-2xl bg-neutral-900 p-2 text-neutral-100 shadow-2xl ring-1 ring-white/10">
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
            onClick={() => setZooming(!zooming)}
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
            title={
              autoplay ? "Stop autoplay" : "Go to the next step every few seconds"
            }
            className={cn(
              arrow,
              autoplay && "bg-white text-neutral-900 hover:bg-neutral-200",
            )}
          >
            {autoplay ? <Pause className="size-4" /> : <Play className="size-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
