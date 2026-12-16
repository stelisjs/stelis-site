import {
  CalendarDays,
  CloudSun,
  Cpu,
  FileText,
  Folder,
  Mail,
  Watch,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { activeRing } from "./Device.tsx";
import { LocalModel } from "./Faces.tsx";
import { cn } from "./lib/utils.ts";
import {
  MODEL,
  connected,
  family,
  type Connection,
  type Line,
  type SourceId,
  type State,
} from "./story.ts";

const tags: Record<Line["tag"], string> = {
  claim: "text-sky-400",
  session: "text-teal-300",
  tool: "text-amber-300",
  command: "text-emerald-400",
  ended: "text-neutral-500",
};

const icons: Record<Connection["kind"], typeof Mail> = {
  calendar: CalendarDays,
  mail: Mail,
  watch: Watch,
  folder: Folder,
  weather: CloudSun,
};

function Row({ line, last }: { line: Line; last: boolean }) {
  const nested = line.tag !== "claim" && line.tag !== "session";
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
          <LocalModel size={14} />
        </span>
      )}
      {line.tag === "session" && (
        <span className="text-neutral-50">Steward</span>
      )}
      {line.tag !== "session" && line.tag !== "ended" && (
        <span className={cn("shrink-0", tags[line.tag])}>
          {line.name ?? line.tag}
        </span>
      )}
      <span className={cn("min-w-0 truncate", line.tag === "ended" && tags.ended)}>
        {line.tag === "session"
          ? `session for ${line.text} · ${MODEL}`
          : line.text}
      </span>
    </li>
  );
}

function lit(state: State, source: SourceId | undefined) {
  const opened = source !== undefined && state.opened.includes(source);
  return cn(
    "transition-colors",
    opened && "text-amber-300",
    opened && source === state.opened.at(-1) && "bg-amber-300/15",
  );
}

function Item({ item, state }: { item: Connection; state: State }) {
  const Icon = icons[item.kind];
  return (
    <li>
      <div
        className={cn(
          "flex items-center gap-1.5 rounded px-1 py-px",
          lit(state, item.source),
        )}
      >
        <Icon className="size-3 shrink-0" />
        <span className="shrink-0">
          {item.kind === "folder" ? `~/Documents/${item.name}` : item.name}
        </span>
        {item.note && (
          <span className="truncate text-neutral-500">{item.note}</span>
        )}
      </div>
      {item.kind === "calendar" && (
        <div className="flex items-center gap-2 py-px pl-5 text-neutral-500">
          {Object.values(family).map((person) => (
            <span key={person.name} className="flex items-center gap-1">
              <span className={cn("size-1.5 rounded-full", person.dot)} />
              {person.name}
            </span>
          ))}
        </div>
      )}
      {item.kind === "calendar" && state.booked && (
        <div className="my-0.5 ml-5 animate-in truncate rounded bg-amber-300/15 px-1.5 py-0.5 text-amber-300 fade-in">
          + Sun 07:30 Long run, 15 km
        </div>
      )}
      {item.files && (
        <ul>
          {item.files.map((file) => (
            <li
              key={file.name}
              className={cn(
                "flex items-center gap-1.5 rounded py-px pr-1 pl-5",
                lit(state, file.source),
              )}
            >
              <FileText className="size-3 shrink-0" />
              <span className="truncate">{file.name}</span>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

function Connected({ state }: { state: State }) {
  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-white/10 bg-neutral-900 font-mono text-[0.6875rem] text-neutral-400">
      <div className="border-b border-white/10 px-3 py-1.5 text-neutral-300">
        Connected on this Mac
      </div>
      <ul className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-2 py-2">
        {connected.map((item) => (
          <Item key={item.name} item={item} state={state} />
        ))}
      </ul>
    </aside>
  );
}

export function MacScreen({ state, active }: { state: State; active: boolean }) {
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
          tom@home
        </span>
        <span className="flex items-center gap-1.5 rounded-full bg-teal-500/15 px-2 py-0.5 font-mono text-[0.6875rem] text-teal-300">
          <Cpu className="size-3" /> {MODEL} · runs here
        </span>
        <span className="flex items-center gap-1.5 text-[0.6875rem] text-neutral-400">
          <span
            className={cn(
              "size-1.5 rounded-full bg-neutral-500",
              state.working && "animate-blink bg-teal-300",
            )}
          />
          {state.working ? "a session is running" : "waiting for work"}
        </span>
      </div>
      <div className="flex min-h-0 flex-1">
        <Connected state={state} />
        <ol
          ref={list}
          className="min-h-0 min-w-0 flex-1 space-y-0.5 overflow-y-auto px-3 py-2.5 font-mono text-xs leading-relaxed text-neutral-300"
        >
          <li>
            <span className="text-neutral-500">$</span> stelis start bots
            --name tom-mac
          </li>
          <li className="text-neutral-500">
            connected to hayes.example · claims the commands of 2 groups
          </li>
          <li className="text-neutral-500">
            <span className={tags.session}>model</span> {MODEL} · open
            weights, served by Ollama on this Mac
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
