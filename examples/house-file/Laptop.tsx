import { FileText, Folder, Mail } from "lucide-react";
import { useEffect, useRef } from "react";
import { activeRing } from "./Device.tsx";
import { Claude } from "./Faces.tsx";
import { cn } from "./lib/utils.ts";
import { folder, type Line, type State } from "./story.ts";

const tags: Record<Line["tag"], string> = {
  claim: "text-sky-400",
  session: "text-[#e8956f]",
  tool: "text-amber-300",
  command: "text-emerald-400",
  ended: "text-neutral-500",
  discord: "text-[#949cf7]",
};

function Row({ line, last }: { line: Line; last: boolean }) {
  const nested = line.tag === "tool" || line.tag === "command" || line.tag === "ended";
  return (
    <li
      className={cn(
        "flex animate-in items-baseline gap-2 fade-in",
        nested && "pl-6",
        line.tag === "session" && "mt-1.5",
        last && "text-neutral-50",
      )}
    >
      {line.tag === "session" && (
        <span className="self-center">
          <Claude size={14} />
        </span>
      )}
      {line.tag === "session" && (
        <span className="text-neutral-50">Porter</span>
      )}
      {line.tag !== "session" && line.tag !== "ended" && (
        <span className={cn("shrink-0", tags[line.tag])}>
          {line.name ?? line.tag}
        </span>
      )}
      <span className={cn("min-w-0 truncate", line.tag === "ended" && tags.ended)}>
        {line.tag === "session" ? `session for ${line.text}` : line.text}
      </span>
    </li>
  );
}

function Papers({ state }: { state: State }) {
  const reading = state.opened.at(-1);
  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-white/10 bg-neutral-900 font-mono text-[0.6875rem] text-neutral-400">
      <div className="border-b border-white/10 px-3 py-1.5 text-neutral-300">
        ~/Documents/house
      </div>
      <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto px-2 py-2">
        {folder.map((group) => (
          <li key={group.name}>
            <div className="flex items-center gap-1.5 px-1">
              <Folder className="size-3 shrink-0" /> {group.name}
            </div>
            <ul>
              {group.files.map((file) => {
                const opened =
                  file.paper !== undefined && state.opened.includes(file.paper);
                return (
                  <li
                    key={file.name}
                    className={cn(
                      "flex items-center gap-1.5 rounded py-px pr-1 pl-5 transition-colors",
                      opened && "text-amber-300",
                      file.paper !== undefined &&
                        file.paper === reading &&
                        "bg-amber-300/15",
                    )}
                  >
                    <FileText className="size-3 shrink-0" />
                    <span className="truncate">{file.name}</span>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>
      <div className="border-t border-white/10 px-3 py-1.5">
        <div className="flex items-center gap-1.5 text-neutral-300">
          <Mail className="size-3" /> Mail · Drafts
          <span className="ml-auto">{state.draft ? 1 : 0}</span>
        </div>
        {state.draft && (
          <div className="mt-1 animate-in truncate rounded bg-amber-300/15 px-1.5 py-0.5 text-amber-300 fade-in">
            To Ridgeway Heating: boiler losing pressure
          </div>
        )}
      </div>
    </aside>
  );
}

export function LaptopScreen({
  state,
  active,
}: {
  state: State;
  active: boolean;
}) {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (list.current) {
      list.current.scrollTop = list.current.scrollHeight;
    }
  }, [state.terminal.length]);

  return (
    <div
      className={cn(
        "flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-black/20 bg-neutral-950 shadow-xl",
        active && activeRing,
      )}
    >
      <div className="flex items-center gap-3 bg-neutral-800 px-3 py-1.5">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-neutral-600" />
          <span className="size-2.5 rounded-full bg-neutral-600" />
          <span className="size-2.5 rounded-full bg-neutral-600" />
        </span>
        <span className="flex-1 text-center font-mono text-[0.6875rem] text-neutral-400">
          maya@home
        </span>
        <span className="flex items-center gap-1.5 text-[0.6875rem] text-neutral-400">
          <span
            className={cn(
              "size-1.5 rounded-full bg-neutral-500",
              state.working !== null && "animate-blink bg-[#e8956f]",
            )}
          />
          {state.working !== null ? "a session is running" : "waiting for work"}
        </span>
      </div>
      <div className="flex min-h-0 flex-1">
        <Papers state={state} />
        <ol
          ref={list}
          className="min-h-0 min-w-0 flex-1 space-y-0.5 overflow-y-auto px-3 py-2.5 font-mono text-xs leading-relaxed text-neutral-300"
        >
          <li>
            <span className="text-neutral-500">$</span> stelis start bots
            discord --name maya-laptop
          </li>
          <li className="text-neutral-500">
            connected to house.example · claims the commands of 2 groups
          </li>
          <li className="text-neutral-500">
            <span className={tags.discord}>discord</span> listening for
            messages to Porter
          </li>
          {state.terminal.map((line, index) => (
            <Row
              key={index}
              line={line}
              last={index === state.terminal.length - 1}
            />
          ))}
        </ol>
      </div>
    </div>
  );
}
