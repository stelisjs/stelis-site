import { useEffect, useRef } from "react";
import { cn } from "./lib/utils.ts";
import { Avatar } from "./People.tsx";
import { actors, type Entry } from "./story.ts";

function EntryRow({
  entry,
  current,
  onGo,
}: {
  entry: Entry;
  current: boolean;
  onGo: () => void;
}) {
  const refused = entry.refused !== undefined;
  return (
    <li data-entry={entry.key} className="shrink-0">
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
            refused && "border-red-300 text-red-500",
          )}
        >
          {entry.kind === "event" ? "E" : "C"}
        </span>
        <span className="min-w-0 flex-1">
          <span
            className={cn(
              "block truncate font-mono text-[0.6875rem] text-neutral-600",
              current && "font-semibold text-neutral-900",
              refused && "text-red-600",
            )}
          >
            {entry.name}
          </span>
          <span className="block truncate text-[0.6875rem] text-neutral-500">
            {entry.detail}
          </span>
          {refused && (
            <span className="block text-[0.6875rem] text-red-600">
              refused: {entry.refused}
            </span>
          )}
        </span>
        <span
          title={`${actors[entry.actor].name} · ${actors[entry.actor].role}`}
          className="flex size-5 shrink-0 items-center justify-center"
        >
          <Avatar actor={entry.actor} className="size-[1.125rem] text-[0.4375rem]" />
        </span>
      </button>
    </li>
  );
}

export function LogPanel({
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
    <aside className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-black/10 bg-card shadow-xl">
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
        {log.length === 0 && (
          <li className="px-2 py-6 text-center text-xs text-neutral-500">
            Nothing is recorded.
          </li>
        )}
        {log.map((entry) => (
          <EntryRow
            key={entry.key}
            entry={entry}
            current={current.has(entry.key)}
            onGo={() => onGo(entry.key)}
          />
        ))}
      </ol>
      <footer className="flex gap-3 border-t px-4 py-1.5 font-mono text-[0.625rem] text-neutral-500">
        <span>C command</span>
        <span>E event</span>
        <span className="ml-auto">click to go to its step</span>
      </footer>
    </aside>
  );
}
