import {
  ArrowLeft,
  Camera,
  Circle,
  FileText,
  Laptop,
  Mail,
  Wrench,
} from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { activeRing } from "./Device.tsx";
import { Avatar } from "./Faces.tsx";
import { cn } from "./lib/utils.ts";
import { BoilerPhoto } from "./Photo.tsx";
import {
  actors,
  papers,
  topUp,
  type Fault,
  type Message,
  type PaperId,
  type State,
} from "./story.ts";

const earlier = [
  { title: "Washing machine door seal replaced", when: "2 Sep" },
  { title: "Roof tiles fixed after the storm", when: "11 Feb" },
];

function PaperChips({ ids }: { ids: PaperId[] }) {
  return (
    <div className="mt-1.5 space-y-1">
      <ul className="flex flex-wrap gap-1">
        {ids.map((id) => (
          <li
            key={id}
            className="flex items-center gap-1 rounded-md border bg-muted/60 px-1.5 py-0.5 font-mono text-[0.625rem] text-foreground"
          >
            <FileText className="size-3 shrink-0" /> {papers[id]}
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-1 text-[0.625rem] text-muted-foreground">
        <Laptop className="size-3" /> read on Maya's laptop
      </div>
    </div>
  );
}

function List({ state }: { state: State }) {
  return (
    <div className="space-y-4 p-4">
      <header>
        <h1 className="text-base font-semibold">House file</h1>
        <div className="text-xs text-muted-foreground">12 Larch Road</div>
      </header>
      <section className="space-y-2">
        <h2 className="text-xs font-medium text-muted-foreground">To do</h2>
        <ul className="overflow-hidden rounded-lg border bg-card">
          {state.tasks.map((task) => (
            <li
              key={task.title}
              className={cn(
                "flex items-center gap-2.5 border-t px-2.5 py-2 text-xs first:border-t-0",
                task.by && "arrive",
              )}
            >
              <Circle className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{task.title}</span>
                <span className="flex items-center gap-1 truncate text-[0.6875rem] text-muted-foreground">
                  {task.by && <Avatar actor={task.by} className="size-3.5" />}
                  {task.note}
                </span>
              </span>
              <span className="shrink-0 text-muted-foreground tabular-nums">
                {task.due}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section className="space-y-2">
        <h2 className="text-xs font-medium text-muted-foreground">
          What happened
        </h2>
        <ul className="overflow-hidden rounded-lg border bg-card">
          {state.fault && (
            <li className="arrive flex items-center gap-2.5 border-t px-2.5 py-2 text-xs first:border-t-0">
              <BoilerPhoto className="size-8 shrink-0 rounded-md" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">
                  Boiler showed F22
                </span>
                <span className="flex items-center gap-1 truncate text-[0.6875rem] text-muted-foreground">
                  <Avatar actor="porter" className="size-3.5" />
                  Low water pressure · from Maya's photo
                </span>
              </span>
              <span className="shrink-0 text-muted-foreground tabular-nums">
                15 Dec
              </span>
            </li>
          )}
          {earlier.map((row) => (
            <li
              key={row.title}
              className="flex items-center gap-2.5 border-t px-2.5 py-2 text-xs text-muted-foreground first:border-t-0"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted">
                <Wrench className="size-3.5" />
              </span>
              <span className="min-w-0 flex-1 truncate font-medium">
                {row.title}
              </span>
              <span className="shrink-0 tabular-nums">{row.when}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function FaultPage({ fault }: { fault: Fault }) {
  return (
    <div className="space-y-4 p-4">
      <span className="flex items-center gap-1 text-xs text-muted-foreground">
        <ArrowLeft className="size-3" /> House file
      </span>
      <header className="flex gap-3">
        <BoilerPhoto className="aspect-4/3 w-28 shrink-0 rounded-lg" />
        <div className="min-w-0 space-y-1">
          <h1 className="text-base leading-tight font-semibold">
            Boiler showed F22
          </h1>
          <div className="text-xs text-muted-foreground">
            Low water pressure · Halden 28c
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Avatar actor="porter" className="size-4" /> Logged by Porter from
            Maya's photo
          </div>
        </div>
      </header>
      {fault.waiting && (
        <div className="arrive flex items-center gap-2 rounded-lg border border-progress/40 bg-progress/10 px-3 py-2 text-xs font-medium">
          <Mail className="size-3.5 shrink-0" /> {fault.waiting}
        </div>
      )}
      <div className="grid gap-4 @md:grid-cols-2">
        <section className="space-y-1.5">
          <h2 className="text-xs font-medium text-muted-foreground">History</h2>
          <ul className="overflow-hidden rounded-lg border bg-card text-xs">
            {fault.history.map((row, index) => (
              <li
                key={row.when}
                className={cn(
                  "flex gap-2 border-t px-2.5 py-1.5 first:border-t-0",
                  index > 0 && "arrive",
                )}
              >
                <span className="shrink-0 font-medium tabular-nums">
                  {row.when}
                </span>
                {row.text}
              </li>
            ))}
          </ul>
        </section>
        <section className="space-y-1.5">
          <h2 className="text-xs font-medium text-muted-foreground">
            What to do
          </h2>
          <ol className="list-decimal space-y-1.5 pl-4 text-xs leading-snug">
            {topUp.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <PaperChips ids={["manual"]} />
        </section>
      </div>
    </div>
  );
}

function Working() {
  return (
    <li className="flex items-center gap-2 text-xs">
      <Avatar actor="porter" className="size-6" />
      <span className="shimmer">Porter is working on Maya's laptop</span>
    </li>
  );
}

function Bubble({ message }: { message: Message }) {
  const mine = message.by !== "porter";
  return (
    <li
      className={cn(
        "flex animate-in gap-2 fade-in slide-in-from-bottom-1",
        mine && "justify-end",
      )}
    >
      {!mine && <Avatar actor={message.by} className="mt-0.5 size-6" />}
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-3 py-2 text-xs leading-snug",
          mine ? "bg-primary text-primary-foreground" : "border bg-card",
        )}
      >
        {message.photo && (
          <BoilerPhoto className="mb-1.5 aspect-4/3 w-full rounded-lg" />
        )}
        {message.text}
        {message.steps && (
          <ol className="mt-1.5 list-decimal space-y-1 pl-4">
            {message.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        )}
        {message.papers && <PaperChips ids={message.papers} />}
        {message.via && (
          <span className="mt-1 flex items-center gap-1 text-[0.625rem] opacity-70">
            <Camera className="size-3" /> sent from Discord
          </span>
        )}
      </div>
    </li>
  );
}

function Remark({ message }: { message: Message }) {
  return (
    <li className="flex animate-in gap-2 fade-in slide-in-from-bottom-1">
      <Avatar actor={message.by} className="mt-0.5 size-6" />
      <div className="min-w-0 text-xs leading-snug">
        <div className="font-medium">
          {actors[message.by].name.split(" ")[0]}
        </div>
        {message.text}
        {message.papers && <PaperChips ids={message.papers} />}
      </div>
    </li>
  );
}

function Side({
  title,
  note,
  count,
  field,
  children,
}: {
  title: ReactNode;
  note: string;
  count: number;
  field: string;
  children: ReactNode;
}) {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (list.current) {
      list.current.scrollTop = list.current.scrollHeight;
    }
  }, [count]);

  return (
    <aside className="flex w-[42%] max-w-80 shrink-0 flex-col border-l bg-card/60">
      <header className="flex items-center gap-2 border-b px-3 py-2 text-xs">
        <span className="flex items-center gap-1.5 font-medium">{title}</span>
        <span className="text-muted-foreground">{note}</span>
      </header>
      <ol
        ref={list}
        className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto p-3"
      >
        {children}
      </ol>
      <div className="p-2.5 pt-0">
        <div className="rounded-full border bg-card px-3 py-1.5 text-xs text-muted-foreground">
          {field}
        </div>
      </div>
    </aside>
  );
}

export function OnlineScreen({
  state,
  active,
}: {
  state: State;
  active: boolean;
}) {
  const fault = state.route === "fault" ? state.fault : null;
  return (
    <div
      className={cn(
        "flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-black/10 bg-background shadow-xl",
        active && activeRing,
      )}
    >
      <div className="flex items-center gap-3 border-b bg-card px-3 py-2">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-neutral-300" />
          <span className="size-2.5 rounded-full bg-neutral-300" />
          <span className="size-2.5 rounded-full bg-neutral-300" />
        </span>
        <span className="min-w-0 flex-1 truncate rounded-md bg-muted px-2 py-0.5 text-center font-mono text-[0.6875rem] text-muted-foreground">
          house.example{fault ? "/faults/boiler-f22" : ""}
        </span>
        <span
          key={state.viewer}
          className="flex animate-in items-center gap-1.5 text-xs fade-in"
        >
          <Avatar actor={state.viewer} className="size-5" />
          <span className="font-medium">{actors[state.viewer].name}</span>
        </span>
      </div>
      <div className="flex min-h-0 flex-1">
        <main className="@container min-w-0 flex-1 overflow-y-auto">
          {fault ? <FaultPage fault={fault} /> : <List state={state} />}
        </main>
        {fault ? (
          <Side
            title="Comments"
            note="on this fault"
            count={state.comments.length}
            field="Write a comment"
          >
            {state.comments.map((message, index) => (
              <Remark key={index} message={message} />
            ))}
            {state.working === "comments" && <Working />}
          </Side>
        ) : (
          <Side
            title={
              <>
                <Avatar actor="porter" className="size-5" /> Porter
              </>
            }
            note="Bot"
            count={state.chat.length}
            field="Message Porter"
          >
            {state.chat.length === 0 && (
              <li className="m-auto max-w-44 text-center text-xs text-muted-foreground">
                Ask Porter about the house, or send it a photo of what broke.
              </li>
            )}
            {state.chat.map((message, index) => (
              <Bubble key={index} message={message} />
            ))}
            {state.working === "chat" && <Working />}
          </Side>
        )}
      </div>
    </div>
  );
}
