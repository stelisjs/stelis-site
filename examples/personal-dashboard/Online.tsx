import {
  Activity,
  CalendarDays,
  Circle,
  Footprints,
  HeartPulse,
  Lock,
  Moon,
  Wallet,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Chips } from "./Chips.tsx";
import { activeRing } from "./Device.tsx";
import { Avatar, Who } from "./Faces.tsx";
import { cn } from "./lib/utils.ts";
import {
  actors,
  family,
  month,
  type Route,
  type State,
  type Suggestion,
} from "./story.ts";

const suggestionIcons: Record<Suggestion["icon"], typeof Moon> = {
  sleep: Moon,
  pressure: Activity,
  run: Footprints,
};

const categories: Array<{ route: Route; name: string; icon: typeof Moon }> = [
  { route: "day", name: "My day", icon: CalendarDays },
  { route: "health", name: "Health", icon: HeartPulse },
  { route: "finance", name: "Financials", icon: Wallet },
];

function Rail({
  state,
  route,
  onPick,
}: {
  state: State;
  route: Route;
  onPick: (route: Route) => void;
}) {
  const items: Record<Route, string[]> = {
    day: state.reminders.map((reminder) => reminder.title),
    health: state.health.map((suggestion) => suggestion.title),
    finance: state.finance.map((note) => note.title),
  };
  return (
    <nav className="flex w-40 shrink-0 flex-col gap-0.5 border-r bg-card/60 p-2">
      <div className="px-2 pt-1 pb-2 text-[0.6875rem] text-muted-foreground">
        Thursday 17 December
      </div>
      {categories.map((category) => {
        const titles = items[category.route];
        const added = titles.some((title) => state.fresh.includes(title));
        return (
          <button
            key={category.route}
            type="button"
            onClick={() => onPick(category.route)}
            aria-current={category.route === route ? "page" : undefined}
            className={cn(
              "flex items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs text-muted-foreground hover:bg-muted",
              category.route === route &&
                "bg-primary font-medium text-primary-foreground hover:bg-primary",
            )}
          >
            <category.icon className="size-3.5 shrink-0" />
            <span className="min-w-0 flex-1 truncate">{category.name}</span>
            {titles.length > 0 && (
              <span
                className={cn(
                  "rounded-full px-1.5 text-[0.625rem] tabular-nums",
                  category.route === route ? "bg-white/20" : "bg-muted",
                  added && "bg-selected text-white",
                )}
              >
                {titles.length}
              </span>
            )}
          </button>
        );
      })}
      <div className="mt-auto flex items-center gap-1.5 px-2 py-1 text-[0.625rem] text-muted-foreground">
        <Lock className="size-3 shrink-0" /> Private to Tom
      </div>
    </nav>
  );
}

function Page({
  title,
  note,
  children,
}: {
  title: string;
  note: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="animate-in space-y-3 p-4 fade-in">
      <header className="flex items-baseline gap-3">
        <h1 className="shrink-0 text-lg font-semibold">{title}</h1>
        <span className="flex min-w-0 items-center gap-2.5 truncate text-xs text-muted-foreground">
          {note}
        </span>
      </header>
      {children}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="min-w-0 space-y-1.5">
      <h2 className="text-xs font-medium text-muted-foreground">{title}</h2>
      {children}
    </section>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed px-4 py-6 text-center text-xs text-muted-foreground">
      {children}
    </p>
  );
}

function MyDay({ state }: { state: State }) {
  return (
    <Page
      title="My day"
      note={Object.values(family).map((person) => (
        <span key={person.name} className="flex items-center gap-1">
          <span className={cn("size-1.5 rounded-full", person.dot)} />
          {person.name}
        </span>
      ))}
    >
      <div className="grid gap-5 @lg:grid-cols-[1.25fr_1fr]">
        <Section title="Plan">
          {state.plan.length === 0 && (
            <Empty>Steward plans your day at 06:30.</Empty>
          )}
          {state.plan.length > 0 && (
            <ul className="overflow-hidden rounded-xl border bg-card">
              {state.plan.map((row) => (
                <li
                  key={row.time}
                  className={cn(
                    "flex items-baseline gap-2.5 border-t px-3 py-2 text-xs first:border-t-0",
                    state.fresh.includes(row.time) && "arrive",
                  )}
                >
                  <span className="w-9 shrink-0 font-medium tabular-nums">
                    {row.time}
                  </span>
                  <span className="w-5 shrink-0 self-center">
                    <Who people={row.who} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{row.title}</span>
                    <span className="block text-[0.6875rem] text-muted-foreground">
                      {row.note}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Section>
        <Section title="Reminders">
          <ul className="overflow-hidden rounded-xl border bg-card">
            {state.reminders.map((reminder) => (
              <li
                key={reminder.title}
                className={cn(
                  "flex items-start gap-2 border-t px-3 py-2 text-xs first:border-t-0",
                  state.fresh.includes(reminder.title) && "arrive",
                )}
              >
                <Circle className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1">
                  <span className="block leading-tight font-medium">
                    {reminder.title}
                  </span>
                  <span className="mt-0.5 flex items-center gap-1 text-[0.6875rem] text-muted-foreground">
                    {reminder.by && (
                      <Avatar actor={reminder.by} className="size-3.5" />
                    )}
                    {reminder.note}
                  </span>
                </span>
                <span className="shrink-0 text-muted-foreground tabular-nums">
                  {reminder.due}
                </span>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </Page>
  );
}

function Health({ state }: { state: State }) {
  return (
    <Page
      title="Health"
      note={
        <>
          <Avatar actor="steward" className="size-4" /> Suggestions from your
          watch and your records
        </>
      }
    >
      {state.health.length === 0 && (
        <Empty>Steward reads your watch and your records each morning.</Empty>
      )}
      <ul className="space-y-2.5">
        {state.health.map((suggestion) => {
          const Icon = suggestionIcons[suggestion.icon];
          return (
            <li
              key={suggestion.title}
              className={cn(
                "flex gap-3 rounded-xl border bg-card px-3.5 py-3",
                state.fresh.includes(suggestion.title) && "arrive",
              )}
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-700">
                <Icon className="size-4" />
              </span>
              <div className="min-w-0 space-y-1">
                <div className="text-sm leading-tight font-medium">
                  {suggestion.title}
                </div>
                <p className="text-xs leading-snug text-muted-foreground">
                  {suggestion.why}
                </p>
                <Chips ids={suggestion.from} />
              </div>
            </li>
          );
        })}
      </ul>
    </Page>
  );
}

function Financials({ state }: { state: State }) {
  return (
    <Page title="Financials" note={`${month.name}, from your monthly report`}>
      <dl className="grid grid-cols-3 gap-2.5">
        {[
          ["In", month.in],
          ["Out", month.out],
          ["Saved", month.saved],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border bg-card px-3.5 py-2.5">
            <dt className="text-[0.6875rem] text-muted-foreground">{label}</dt>
            <dd className="text-base font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <Section title="Needs your attention">
        {state.finance.length === 0 && (
          <Empty>Steward notes here what it finds in your reports.</Empty>
        )}
        <ul className="space-y-2.5">
          {state.finance.map((note) => (
            <li
              key={note.title}
              className={cn(
                "space-y-1 rounded-xl border bg-card px-3.5 py-3",
                state.fresh.includes(note.title) && "arrive",
              )}
            >
              <div className="flex items-baseline gap-3">
                <span className="min-w-0 flex-1 text-sm leading-tight font-medium">
                  {note.title}
                </span>
                <span className="shrink-0 text-sm font-semibold tabular-nums">
                  {note.amount}
                </span>
              </div>
              <p className="text-xs leading-snug text-muted-foreground">
                {note.text}
              </p>
              <Chips ids={note.from} />
            </li>
          ))}
        </ul>
      </Section>
    </Page>
  );
}

const pages: Record<Route, (props: { state: State }) => ReactNode> = {
  day: MyDay,
  health: Health,
  finance: Financials,
};

export function OnlineScreen({
  state,
  active,
}: {
  state: State;
  active: boolean;
}) {
  const [picked, setPicked] = useState<{ at: number; route: Route }>();
  const route = picked?.at === state.log.length ? picked.route : state.route;
  const CurrentPage = pages[route];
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
        <span className="flex min-w-0 flex-1 items-center justify-center gap-1.5 truncate rounded-md bg-muted px-2 py-0.5 font-mono text-[0.6875rem] text-muted-foreground">
          <Lock className="size-3 shrink-0" /> hayes.example/{route}
        </span>
        <span className="flex items-center gap-1.5 text-xs">
          <Avatar actor="tom" className="size-5" />
          <span className="font-medium">{actors.tom.name}</span>
          <span className="flex items-center gap-1 rounded-full bg-done/15 px-1.5 py-0.5 text-[0.625rem] font-medium text-done">
            <Lock className="size-2.5" /> passkey
          </span>
        </span>
      </div>
      <div className="flex min-h-0 flex-1">
        <Rail
          state={state}
          route={route}
          onPick={(next) => setPicked({ at: state.log.length, route: next })}
        />
        <main className="@container min-w-0 flex-1 overflow-y-auto">
          <CurrentPage key={route} state={state} />
        </main>
      </div>
    </div>
  );
}
