import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

const AUTOPLAY_MILLISECONDS = 3000;

// A drawing you step through. `steps` holds the sentence for each step, and
// `children` draws the content of the SVG at a step.
export function Walk({
  label,
  width,
  height,
  steps,
  children,
}: {
  label: string;
  width: number;
  height: number;
  steps: ReactNode[];
  children: (step: number) => ReactNode;
}) {
  const [step, setStep] = useState(0);
  const [autoplay, setAutoplay] = useState(false);
  const last = steps.length - 1;

  useEffect(() => {
    if (!autoplay) {
      return;
    }
    if (step === last) {
      setAutoplay(false);
      return;
    }
    const timer = setTimeout(() => setStep(step + 1), AUTOPLAY_MILLISECONDS);
    return () => clearTimeout(timer);
  }, [autoplay, step, last]);

  function go(next: number) {
    setStep(Math.min(last, Math.max(0, next)));
  }

  return (
    <figure
      className="walk"
      onKeyDown={(event) => {
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          go(event.key === "ArrowRight" ? step + 1 : step - 1);
        }
      }}
    >
      <div className="walk-head">
        <figcaption aria-live="polite">
          <span key={step}>{steps[step]}</span>
        </figcaption>
        <div className="walk-bar">
          <button
            type="button"
            onClick={() => go(step - 1)}
            disabled={step === 0}
            aria-label="Previous step"
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <span className="walk-count">
            {step + 1} / {last + 1}
          </span>
          <button
            type="button"
            onClick={() => go(step + 1)}
            disabled={step === last}
            aria-label="Next step"
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (!autoplay && step === last) {
                setStep(0);
              }
              setAutoplay(!autoplay);
            }}
            aria-label="Autoplay"
            aria-pressed={autoplay}
            title={autoplay ? "Stop autoplay" : "Go to the next step every few seconds"}
          >
            {autoplay ? (
              <Pause size={15} aria-hidden="true" />
            ) : (
              <Play size={15} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
      <div className="walk-stage" onClick={() => go(step + 1)}>
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
          {children(step)}
        </svg>
      </div>
    </figure>
  );
}
