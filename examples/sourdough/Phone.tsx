import { ChevronLeft, Plus } from "lucide-react";
import { useEffect, useRef } from "react";
import { activeRing } from "./Device.tsx";
import { Avatar, Bubbles } from "./Faces.tsx";
import { Jar } from "./Jar.tsx";
import { cn } from "./lib/utils.ts";
import { hourOf, moods, type Message, type Reading, type Report, type State } from "./story.ts";

const app =
  "rounded-sm bg-[#5865f2] px-1 text-[0.5625rem] leading-4 font-semibold text-white";

function Spark({ readings, tint }: { readings: Reading[]; tint: string }) {
  const points = readings.map(
    (each) =>
      [((hourOf(each.at) - 8) / 12) * 96 + 2, 20 - (each.rise / 150) * 18] as const,
  );
  const last = points.at(-1);
  return (
    <svg viewBox="0 0 100 22" className="mt-1.5 w-full" aria-hidden>
      <line x1="2" x2="98" y1="20" y2="20" stroke="#ffffff" opacity="0.15" />
      <polyline
        points={points.map(([x, y]) => `${x},${y}`).join(" ")}
        fill="none"
        stroke="#dbdee1"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {last && <circle cx={last[0]} cy={last[1]} r="2.2" fill={tint} />}
    </svg>
  );
}

function Card({ report }: { report: Report }) {
  const mood = moods[report.mood];
  return (
    <div
      className="mt-1.5 flex gap-2 rounded-md border-l-[3px] bg-[#2b2d31] p-2"
      style={{ borderColor: mood.tint }}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="size-6 shrink-0">
            <Bubbles mood={report.mood} />
          </span>
          <span className="text-xs font-semibold text-white">{mood.label}</span>
        </div>
        <dl className="mt-1.5 space-y-0.5 text-[0.6875rem]">
          {report.stats.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-2">
              <dt className="text-[#949ba4]">{label}</dt>
              <dd className="font-semibold text-[#dbdee1]">{value}</dd>
            </div>
          ))}
        </dl>
        {report.readings && (
          <Spark readings={report.readings} tint={mood.tint} />
        )}
      </div>
      {report.scene && (
        <Jar scene={report.scene} className="h-[4.5rem] w-12 shrink-0 rounded" />
      )}
    </div>
  );
}

function Post({ message }: { message: Message }) {
  const bot = message.by === "bubbles";
  return (
    <li className="flex animate-in gap-2.5 fade-in slide-in-from-bottom-1">
      <Avatar actor={message.by} className="mt-0.5 size-8 text-xs" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="text-[0.8125rem] font-semibold text-white">
            {bot ? "Bubbles" : "Hannah"}
          </span>
          {bot && <span className={app}>APP</span>}
          <span className="text-[0.625rem] text-[#949ba4]">{message.time}</span>
        </div>
        <p className="text-[0.8125rem] leading-snug text-[#dbdee1]">
          {message.text}
        </p>
        {message.report && <Card report={message.report} />}
      </div>
    </li>
  );
}

export function PhoneScreen({
  state,
  active,
}: {
  state: State;
  active: boolean;
}) {
  const list = useRef<HTMLOListElement>(null);
  const mood = moods[state.mood];

  useEffect(() => {
    if (list.current) {
      list.current.scrollTop = list.current.scrollHeight;
    }
  }, [state.discord.length, state.typing]);

  return (
    <div className="flex min-h-0 flex-1 items-center justify-center">
      <div
        className={cn(
          "flex aspect-[9/18.5] max-h-full w-full flex-col overflow-hidden rounded-[2.25rem] border-[7px] border-neutral-900 bg-[#313338] shadow-2xl",
          active && activeRing,
        )}
      >
        <div className="relative flex shrink-0 items-center justify-between px-5 pt-2 pb-1 text-[0.625rem] font-semibold text-white">
          <span>{state.discord.at(-1)?.time ?? state.clock}</span>
          <span className="absolute top-1.5 left-1/2 h-4 w-16 -translate-x-1/2 rounded-full bg-neutral-900" />
          <span className="h-2 w-4 rounded-[3px] border border-white/70">
            <span className="block h-full w-3/4 rounded-[1px] bg-white" />
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2 border-b border-black/30 px-3 py-2">
          <ChevronLeft className="size-4 shrink-0 text-[#b5bac1]" />
          <span className="size-9 shrink-0">
            <Bubbles mood={state.mood} animate />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold text-white">Bubbles</span>
              <span className={app}>APP</span>
            </div>
            <div
              key={state.mood}
              className="flex animate-in items-center gap-1 text-[0.6875rem] text-[#b5bac1] fade-in"
            >
              <span
                className="size-1.5 rounded-full"
                style={{ backgroundColor: mood.tint }}
              />
              {mood.label}
            </div>
          </div>
        </div>
        <ol
          ref={list}
          className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-3 py-3"
        >
          <li className="mt-auto pb-1">
            <p className="text-xs leading-snug text-[#b5bac1]">
              This is the beginning of your direct message history with Bubbles.
            </p>
          </li>
          {state.discord.map((message, index) => (
            <Post key={index} message={message} />
          ))}
        </ol>
        <div className="h-5 shrink-0 px-3 text-[0.6875rem] text-[#b5bac1]">
          {state.typing && (
            <span className="animate-blink">
              <span className="font-semibold text-white">Bubbles</span> is
              typing…
            </span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2 px-3 pb-4">
          <span className="flex size-8 items-center justify-center rounded-full bg-[#383a40] text-[#b5bac1]">
            <Plus className="size-4" />
          </span>
          <span className="flex-1 rounded-full bg-[#383a40] px-3 py-1.5 text-xs text-[#949ba4]">
            Message @Bubbles
          </span>
        </div>
      </div>
    </div>
  );
}
