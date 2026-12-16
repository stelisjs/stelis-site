import { ArrowUp, ChevronLeft, Laptop, Lock } from "lucide-react";
import { useEffect, useRef } from "react";
import { Chips } from "./Chips.tsx";
import { activeRing } from "./Device.tsx";
import { Avatar } from "./Faces.tsx";
import { cn } from "./lib/utils.ts";
import type { Message, State } from "./story.ts";

function Bubble({ message }: { message: Message }) {
  const mine = message.by !== "steward";
  return (
    <li
      className={cn(
        "flex animate-in flex-col gap-0.5 fade-in slide-in-from-bottom-1",
        mine ? "items-end" : "items-start",
      )}
    >
      <div
        className={cn(
          "max-w-[90%] rounded-2xl px-3 py-2 text-[0.8125rem] leading-snug",
          mine ? "bg-primary text-primary-foreground" : "border bg-card",
        )}
      >
        {message.text}
        {message.read && (
          <div className="mt-2 space-y-1">
            <Chips ids={message.read} />
            <span className="flex items-center gap-1 text-[0.625rem] text-muted-foreground">
              <Laptop className="size-3" /> read on Tom's Mac
            </span>
          </div>
        )}
      </div>
      <span className="px-1.5 text-[0.625rem] text-muted-foreground tabular-nums">
        {message.time}
      </span>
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

  useEffect(() => {
    if (list.current) {
      list.current.scrollTop = list.current.scrollHeight;
    }
  }, [state.chat.length, state.working]);

  return (
    <div className="flex min-h-0 flex-1 items-center justify-center">
      <div
        className={cn(
          "flex aspect-[9/18.5] max-h-full w-full flex-col overflow-hidden rounded-[2.25rem] border-[7px] border-neutral-900 bg-background shadow-2xl",
          active && activeRing,
        )}
      >
        <div className="relative flex shrink-0 items-center justify-between bg-card px-5 pt-2 pb-1 text-[0.625rem] font-semibold">
          <span className="tabular-nums">
            {state.chat.at(-1)?.time ?? "06:30"}
          </span>
          <span className="absolute top-1.5 left-1/2 h-4 w-16 -translate-x-1/2 rounded-full bg-neutral-900" />
          <span className="h-2 w-4 rounded-[3px] border border-foreground/60">
            <span className="block h-full w-3/4 rounded-[1px] bg-foreground" />
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2 border-b bg-card px-3 py-2">
          <ChevronLeft className="size-4 text-muted-foreground" />
          <Avatar actor="steward" className="size-7" />
          <div className="min-w-0 flex-1">
            <div className="text-sm leading-tight font-semibold">Steward</div>
            <div className="flex items-center gap-1 text-[0.625rem] text-muted-foreground">
              <Lock className="size-2.5" /> hayes.example
            </div>
          </div>
        </div>
        <ol
          ref={list}
          className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-3 py-3"
        >
          {state.chat.length === 0 && !state.working && (
            <li className="m-auto max-w-48 text-center text-xs text-muted-foreground">
              Ask Steward anything. It answers from your calendars, mail,
              records, reports and watch.
            </li>
          )}
          {state.chat.map((message, index) => (
            <Bubble key={index} message={message} />
          ))}
          {state.working && (
            <li className="flex items-center gap-2 text-xs">
              <Avatar actor="steward" className="size-5" />
              <span className="shimmer">Steward is working on Tom's Mac</span>
            </li>
          )}
        </ol>
        <div className="flex shrink-0 items-center gap-2 px-3 pt-1 pb-4">
          <span className="flex-1 rounded-full border bg-card px-3 py-1.5 text-xs text-muted-foreground">
            Message Steward
          </span>
          <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <ArrowUp className="size-4" />
          </span>
        </div>
      </div>
    </div>
  );
}
