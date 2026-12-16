import { useEffect, useRef } from "react";
import { bots } from "./files.ts";
import { Claude, Face } from "./Faces.tsx";
import { cn } from "./lib/utils.ts";
import type { Actor, Driver, Entry } from "./story.ts";

function nameOf(actor: Actor): string {
  return actor === "you" ? "You" : bots[actor].name;
}

function EntryRow({
  entry,
  current,
  onGo,
}: {
  entry: Entry;
  current: boolean;
  onGo: () => void;
}) {
  return (
    <li className="shrink-0">
      <button
        type="button"
        onClick={onGo}
        aria-current={current ? "step" : undefined}
        className={cn(
          "flex w-full animate-in items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors fade-in hover:bg-black/5",
          current && "bg-selected/20 hover:bg-selected/25",
        )}
      >
        <span className="w-5 shrink-0 text-right font-mono text-[0.625rem] text-neutral-400">
          {entry.n}
        </span>
        <span
          className={cn(
            "flex size-4 shrink-0 items-center justify-center rounded-sm font-mono text-[0.5625rem] font-bold",
            entry.kind === "event"
              ? "bg-neutral-400 text-white"
              : "border border-neutral-400 text-neutral-500",
          )}
        >
          {entry.kind === "event" ? "E" : "C"}
        </span>
        <span className="min-w-0 flex-1">
          <span
            className={cn(
              "block truncate font-mono text-[0.6875rem] text-neutral-600",
              current && "font-semibold text-neutral-900",
            )}
          >
            {entry.name}
          </span>
          <span className="block truncate text-[0.6875rem] text-neutral-500">
            {entry.detail}
          </span>
        </span>
        <span className="flex size-5 shrink-0 items-center justify-center">
          {entry.session ? (
            <Claude size={18} />
          ) : (
            <Face actor={entry.actor} size={18} />
          )}
        </span>
      </button>
    </li>
  );
}

export function Happening({ driver }: { driver: Driver | null }) {
  return (
    <section className="overflow-hidden rounded-xl border border-black/10 bg-card shadow-xl">
      <h2 className="px-4 pt-4 text-sm font-semibold">What is happening?</h2>
      <div className="h-36 px-4 pt-3">
        {driver && (
          <div key={driver.text} className="animate-in fade-in">
            <div className="flex items-center gap-3">
              <span className="flex -space-x-3">
                {[driver.actor, driver.also].map(
                  (actor) =>
                    actor !== undefined && (
                      <span
                        key={actor}
                        className="rounded-full bg-card ring-4 ring-selected/30"
                      >
                        <Face actor={actor} size={44} />
                      </span>
                    ),
                )}
              </span>
              <div className="min-w-0">
                <div className="text-sm font-semibold">
                  {nameOf(driver.actor)}
                  {driver.also !== undefined && ` and ${nameOf(driver.also)}`}
                </div>
                <div className="text-xs text-muted-foreground">
                  {driver.actor === "you"
                    ? "driving"
                    : driver.also === undefined
                      ? "Bot · driving"
                      : "Bots · driving"}
                </div>
              </div>
            </div>
            <p className="mt-3 text-sm leading-snug">{driver.text}</p>
          </div>
        )}
      </div>
    </section>
  );
}

export function EventLog({
  log,
  current,
  onGo,
}: {
  log: Entry[];
  current: ReadonlySet<string>;
  onGo: (key: string) => void;
}) {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (list.current) {
      list.current.scrollTop = list.current.scrollHeight;
    }
  }, [log.length]);

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-black/10 bg-card shadow-xl">
      <header className="flex items-baseline justify-between gap-2 border-b px-4 py-2.5">
        <h2 className="text-sm font-semibold">Stored event log</h2>
        <span className="font-mono text-[0.6875rem] text-neutral-500">
          {log.length}
        </span>
      </header>
      <ol
        ref={list}
        className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-2"
      >
        {log.map((entry) => (
          <EntryRow
            key={entry.key}
            entry={entry}
            current={current.has(entry.key)}
            onGo={() => onGo(entry.key)}
          />
        ))}
      </ol>
      <footer className="flex items-center gap-3 border-t px-4 py-1.5 font-mono text-[0.625rem] text-neutral-500">
        <span>C command</span>
        <span>E event</span>
        <span className="flex items-center gap-1">
          <Claude size={11} /> session
        </span>
      </footer>
    </section>
  );
}
