import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowDown } from "lucide-react";
import { Face } from "./Faces.tsx";
import { cn } from "./lib/utils.ts";
import { trace, traceMark, type Entry } from "./story.ts";

const SLOT = "trace";

function place(host: Element): HTMLElement | null {
  const root = host.shadowRoot;
  if (!root) {
    return null;
  }
  if (!root.querySelector("style[data-trace]")) {
    const style = document.createElement("style");
    style.dataset.trace = "";
    style.textContent = "[data-trace] > :not(slot) { display: none !important; }";
    root.append(style);
  }
  const bubble = [...root.querySelectorAll(".stelis-chat-note-bubble")].find(
    (each) =>
      each.hasAttribute("data-trace") || each.textContent.trim() === traceMark,
  );
  if (!bubble) {
    return null;
  }
  if (!bubble.querySelector(`slot[name="${SLOT}"]`)) {
    bubble.setAttribute("data-trace", "");
    const slot = document.createElement("slot");
    slot.name = SLOT;
    bubble.append(slot);
  }
  let box = host.querySelector<HTMLElement>(`:scope > [slot="${SLOT}"]`);
  if (!box) {
    box = document.createElement("div");
    box.slot = SLOT;
    host.append(box);
  }
  return box;
}

function EntryChip({ entry }: { entry: Entry }) {
  return (
    <div className="flex w-full items-center gap-1.5 rounded-md border border-black/10 px-1.5 py-1">
      <span
        className={cn(
          "flex size-4 shrink-0 items-center justify-center rounded-sm font-mono text-[0.5625rem] font-bold",
          entry.kind === "event"
            ? "bg-foreground text-background"
            : "border border-muted-foreground/60 text-muted-foreground",
        )}
      >
        {entry.kind === "event" ? "E" : "C"}
      </span>
      <span className="min-w-0 flex-1 truncate font-mono text-[0.6875rem] leading-4">
        {entry.name}
      </span>
      <span className="font-mono text-[0.625rem] leading-4 text-muted-foreground">
        #{entry.n}
      </span>
    </div>
  );
}

function Steps({ log }: { log: Entry[] }) {
  return (
    <div className="max-w-[33rem] whitespace-normal">
      <p>
        These are the {trace.steps.length} steps that led to the new sales
        sheet, with the commands and events the log holds for each.
      </p>
      <ol className="mt-3">
        {trace.steps.map((step, index) => (
          <li key={step.text} className="flex gap-2.5">
            <div className="flex flex-col items-center">
              <Face actor={step.actor} size={24} />
              {index < trace.steps.length - 1 && (
                <span className="my-1 w-px flex-1 bg-black/15" />
              )}
            </div>
            <div className="min-w-0 flex-1 pb-1">
              <p className="font-medium">{step.text}</p>
              <div className="mt-1.5 space-y-1">
                {step.entries
                  .flatMap((key) => log.find((entry) => entry.key === key) ?? [])
                  .map((entry) => (
                    <EntryChip key={entry.key} entry={entry} />
                  ))}
              </div>
              {step.then !== undefined && (
                <p className="mt-2 mb-3 flex items-start gap-1 text-[0.8125rem] leading-snug text-muted-foreground">
                  <ArrowDown className="mt-0.5 size-3 shrink-0" />
                  {step.then}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-2">{trace.closing}</p>
    </div>
  );
}

export function TraceAnswer({
  connection,
  log,
}: {
  connection: number;
  log: Entry[];
}) {
  const [box, setBox] = useState<HTMLElement | null>(null);

  useEffect(() => {
    let watcher: MutationObserver | undefined;
    const waiting = setInterval(() => {
      const host = document.querySelector("stelis-chat");
      if (!host?.shadowRoot) {
        return;
      }
      clearInterval(waiting);
      const look = () => setBox(place(host));
      watcher = new MutationObserver(look);
      watcher.observe(host.shadowRoot, {
        subtree: true,
        childList: true,
        characterData: true,
      });
      look();
    }, 20);
    return () => {
      clearInterval(waiting);
      watcher?.disconnect();
      setBox(null);
    };
  }, [connection]);

  return box && createPortal(<Steps log={log} />, box);
}
