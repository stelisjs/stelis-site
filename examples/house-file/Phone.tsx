import { ChevronLeft, Plus } from "lucide-react";
import { useEffect, useRef } from "react";
import { activeRing } from "./Device.tsx";
import { Avatar } from "./Faces.tsx";
import { cn } from "./lib/utils.ts";
import { BoilerPhoto } from "./Photo.tsx";
import type { Message, State } from "./story.ts";

const app =
  "rounded-sm bg-[#5865f2] px-1 text-[0.5625rem] leading-4 font-semibold text-white";

function Post({ message }: { message: Message }) {
  const bot = message.by === "porter";
  return (
    <li className="flex animate-in gap-2.5 fade-in slide-in-from-bottom-1">
      <Avatar actor={message.by} className="mt-0.5 size-8 text-xs" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="text-[0.8125rem] font-semibold text-white">
            {bot ? "Porter" : "Maya"}
          </span>
          {bot && <span className={app}>APP</span>}
          <span className="text-[0.625rem] text-[#949ba4]">{message.time}</span>
        </div>
        <p className="text-[0.8125rem] leading-snug text-[#dbdee1]">
          {message.text}
        </p>
        {message.photo && (
          <BoilerPhoto className="mt-1.5 aspect-4/3 w-full rounded-lg" />
        )}
        {message.steps && (
          <div className="mt-1.5 rounded-md border-l-[3px] border-[#5865f2] bg-[#2b2d31] px-2.5 py-2 text-xs text-[#dbdee1]">
            <ol className="list-decimal space-y-1 pl-4">
              {message.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <div className="pt-1.5 text-[#00a8fc]">
              house.example/faults/boiler-f22
            </div>
          </div>
        )}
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
          <span>{state.discord.at(-1)?.time ?? "07:41"}</span>
          <span className="absolute top-1.5 left-1/2 h-4 w-16 -translate-x-1/2 rounded-full bg-neutral-900" />
          <span className="h-2 w-4 rounded-[3px] border border-white/70">
            <span className="block h-full w-3/4 rounded-[1px] bg-white" />
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2 border-b border-black/30 px-3 py-2">
          <ChevronLeft className="size-4 text-[#b5bac1]" />
          <Avatar actor="porter" className="size-6" />
          <span className="text-sm font-semibold text-white">Porter</span>
          <span className={app}>APP</span>
        </div>
        <ol
          ref={list}
          className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-3 py-3"
        >
          <li className="mt-auto pb-1">
            <Avatar actor="porter" className="size-12" />
            <div className="mt-1.5 text-base font-bold text-white">Porter</div>
            <p className="text-xs leading-snug text-[#b5bac1]">
              This is the beginning of your direct message history with Porter.
            </p>
          </li>
          {state.discord.map((message, index) => (
            <Post key={index} message={message} />
          ))}
        </ol>
        <div className="h-5 shrink-0 px-3 text-[0.6875rem] text-[#b5bac1]">
          {state.typing && (
            <span className="animate-blink">
              <span className="font-semibold text-white">Porter</span> is
              typing…
            </span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2 px-3 pb-4">
          <span className="flex size-8 items-center justify-center rounded-full bg-[#383a40] text-[#b5bac1]">
            <Plus className="size-4" />
          </span>
          <span className="flex-1 rounded-full bg-[#383a40] px-3 py-1.5 text-xs text-[#949ba4]">
            Message @Porter
          </span>
        </div>
      </div>
    </div>
  );
}
