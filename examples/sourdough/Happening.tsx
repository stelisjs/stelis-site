import { useEffect, useRef } from "react";
import { Avatar, Claude } from "./Faces.tsx";
import { cn } from "./lib/utils.ts";
import { actors, places, type Beat, type Entry, type MoodId } from "./story.ts";

function whereOf(beat: Beat): string | undefined {
  const actor = beat.driver?.actor;
  if (actor === undefined || actor === "camera") {
    return undefined;
  }
  return actor === "hannah" ? places.phone.at : places.server.at;
}

function QuietRow({
  entry,
  current,
  onGo,
}: {
  entry: Entry;
  current: boolean;
  onGo: () => void;
}) {
  return (
    <li data-entry={entry.key} className="shrink-0">
      <button
        type="button"
        onClick={onGo}
        className={cn(
          "w-full animate-in rounded-md border border-dashed border-neutral-300 px-2 py-1.5 text-left transition-colors fade-in hover:bg-black/5",
          current && "bg-selected/20 hover:bg-selected/25",
        )}
      >
        <span className="block font-mono text-[0.6875rem] text-neutral-600">
          {entry.first} to {entry.n} · {entry.name}
        </span>
        <span className="block truncate text-[0.6875rem] text-neutral-500">
          {entry.detail}
        </span>
      </button>
    </li>
  );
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
        <span
          title={
            entry.session
              ? "Claude session"
              : `${actors[entry.actor].name} · ${actors[entry.actor].role}`
          }
          className="flex size-5 shrink-0 items-center justify-center"
        >
          {entry.session ? (
            <Claude size={18} />
          ) : (
            <Avatar
              actor={entry.actor}
              className="size-[1.125rem] text-[0.4375rem]"
            />
          )}
        </span>
      </button>
    </li>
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
    <section className="flex h-full cursor-default flex-col overflow-hidden rounded-xl border border-black/10 bg-card shadow-xl">
      <header className="flex items-baseline justify-between gap-2 border-b px-4 py-2.5">
        <h2 className="text-sm font-semibold">
          Stored event log{" "}
          <span className="text-xs font-normal text-neutral-500">
            · kept on the server
          </span>
        </h2>
        <span className="font-mono text-[0.6875rem] text-neutral-500">
          {log.at(-1)?.n ?? 0}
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
        {log.map((entry) => {
          const Row = entry.kind === "quiet" ? QuietRow : EntryRow;
          return (
            <Row
              key={entry.key}
              entry={entry}
              current={current.has(entry.key)}
              onGo={() => onGo(entry.key)}
            />
          );
        })}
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

export function Happening({ beat, mood }: { beat: Beat; mood: MoodId }) {
  const driver = beat.driver;
  const where = whereOf(beat);
  return (
    <section className="overflow-hidden rounded-xl border border-black/10 bg-card shadow-xl">
      <h2 className="px-4 pt-4 text-sm font-semibold">What is happening?</h2>
      <div className="h-48 px-4 pt-3">
        {driver === null ? (
          <div className="flex items-center gap-3">
            <span className="size-11 shrink-0 rounded-full border-2 border-dashed border-border" />
            <p className="text-sm text-muted-foreground">
              Nobody is acting. Hannah fed her starter at 08:00 and put a
              rubber band around the jar at its level. The old phone is
              watching it.
            </p>
          </div>
        ) : (
          <div key={driver.text} className="animate-in fade-in">
            <div className="flex items-center gap-3">
              <Avatar
                actor={driver.actor}
                mood={mood}
                className="size-11 text-sm ring-4 ring-selected/30"
              />
              <div className="min-w-0">
                <div className="text-sm font-semibold">
                  {actors[driver.actor].name}
                </div>
                <div className="text-xs text-muted-foreground">
                  {actors[driver.actor].role}
                  {where && ` · ${where}`}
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
