import { useEffect, useRef } from "react";
import { activeRing } from "./Device.tsx";
import { Claude } from "./Faces.tsx";
import { cn } from "./lib/utils.ts";
import type { State, Turn } from "./story.ts";

function TurnRow({ turn }: { turn: Turn }) {
  if (turn.kind === "prompt") {
    return (
      <li className="flex animate-in gap-2 rounded-md border border-white/15 px-2.5 py-1.5 text-neutral-200 fade-in">
        <span className="shrink-0 text-neutral-500">&gt;</span>
        <span>{turn.text}</span>
      </li>
    );
  }
  if (turn.kind === "say") {
    return (
      <li className="flex animate-in gap-2 text-neutral-200 fade-in">
        <span className="shrink-0">⏺</span>
        <span>{turn.text}</span>
      </li>
    );
  }
  return (
    <li className="flex animate-in gap-2 fade-in">
      <span
        className={cn(
          "shrink-0",
          turn.result === undefined
            ? "animate-blink text-neutral-500"
            : "text-emerald-400",
        )}
      >
        ⏺
      </span>
      <span className="min-w-0 text-neutral-400">
        <span className="font-semibold text-neutral-50">{turn.name}</span>(
        {turn.input})
      </span>
      {turn.result !== undefined && (
        <span className="flex animate-in gap-2 text-neutral-500 fade-in">
          <span className="shrink-0">→</span>
          <span>{turn.result}</span>
        </span>
      )}
    </li>
  );
}

export function ServerScreen({
  state,
  active,
}: {
  state: State;
  active: boolean;
}) {
  const list = useRef<HTMLOListElement>(null);
  const session = state.session;

  useEffect(() => {
    if (list.current) {
      list.current.scrollTop = list.current.scrollHeight;
    }
  }, [state.log.length]);

  return (
    <div
      className={cn(
        "flex min-h-0 flex-1 cursor-default flex-col overflow-hidden rounded-xl border border-black/20 bg-neutral-950 shadow-xl",
        active && activeRing,
      )}
    >
      <div className="flex shrink-0 items-center gap-3 bg-neutral-800 px-3 py-1.5 font-mono text-[0.6875rem] text-neutral-400">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-neutral-600" />
          <span className="size-2.5 rounded-full bg-neutral-600" />
          <span className="size-2.5 rounded-full bg-neutral-600" />
        </span>
        {session !== null && (
          <span
            key={session.id}
            className="flex animate-in items-center gap-1.5 fade-in"
          >
            <Claude size={16} />
            <span className="font-semibold text-neutral-50">Claude</span>
            <span>Bubbles · /srv/starter</span>
          </span>
        )}
        <span className="flex-1" />
        {session === null && <span>no session is running</span>}
        {session !== null && session.ended === undefined && (
          <span className="animate-blink text-[#e8956f]">✻ Working…</span>
        )}
        {session !== null && session.ended !== undefined && (
          <span className="animate-in fade-in">
            ended after {session.ended} s
          </span>
        )}
      </div>
      {session === null ? (
        <div className="flex min-h-0 flex-1 items-center justify-center px-6 text-center font-mono text-xs leading-relaxed text-neutral-600">
          No session yet. One starts when a picture arrives.
        </div>
      ) : (
        <ol
          key={session.id}
          ref={list}
          className="min-h-0 flex-1 animate-in space-y-2 overflow-y-auto px-4 py-3 font-mono text-xs leading-relaxed text-neutral-300 fade-in"
        >
          {session.turns.map((turn, index) => (
            <TurnRow key={index} turn={turn} />
          ))}
        </ol>
      )}
    </div>
  );
}
