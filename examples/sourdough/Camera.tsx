import { BatteryCharging, Check } from "lucide-react";
import { activeRing } from "./Device.tsx";
import { cn } from "./lib/utils.ts";
import { hourOf, scenes, type Scene, type State } from "./story.ts";

const photo = new URL("./starter.jpg", import.meta.url).href;

const corner = "absolute size-4 border-white/80";

const lights: Record<Scene["light"], string> = {
  morning: "saturate(0.85) brightness(1.03)",
  day: "none",
  evening: "brightness(0.72) sepia(0.3)",
};

function clockOf(hour: number): string {
  return `${String(hour).padStart(2, "0")}:00`;
}

function lightAt(hour: number): Scene["light"] {
  if (hour < 12) {
    return "morning";
  }
  return hour < 17 ? "day" : "evening";
}

function sentHours(sent: string | null): number[] {
  if (sent === null) {
    return [];
  }
  const last = Math.floor(hourOf(sent));
  return Array.from({ length: last - 8 }, (_, index) => 9 + index);
}

export function CameraScreen({
  state,
  active,
}: {
  state: State;
  active: boolean;
}) {
  const hours = sentHours(state.sent);

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
      <div
        className={cn(
          "relative flex aspect-[9/18.5] max-h-full w-full flex-col rounded-[1.75rem] border border-neutral-400 bg-neutral-100 px-2 shadow-2xl",
          active && activeRing,
        )}
      >
        <div className="flex h-9 shrink-0 items-center justify-center gap-2">
          <span className="size-1.5 rounded-full bg-neutral-400" />
          <span className="h-1 w-10 rounded-full bg-neutral-400" />
        </div>
        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-sm bg-black">
          <div className="flex shrink-0 items-center justify-between bg-neutral-900 px-2.5 py-1 text-[0.625rem] font-semibold text-white">
            <span>{state.clock}</span>
            <span className="rounded-full bg-neutral-700 px-2 py-px font-mono text-[0.5625rem] font-normal text-neutral-300">
              starter.example/camera
            </span>
            <BatteryCharging className="size-3.5 text-emerald-400" />
          </div>
          <div className="relative aspect-[4/3] shrink-0 overflow-hidden">
            <img
              src={photo}
              alt="A jar of sourdough starter beside a thermometer"
              className="absolute inset-0 size-full object-cover"
              style={{ filter: lights[scenes[state.scene].light] }}
            />
            <span className={cn(corner, "top-2 left-2 border-t-2 border-l-2")} />
            <span className={cn(corner, "top-2 right-2 border-t-2 border-r-2")} />
            <span className={cn(corner, "bottom-2 left-2 border-b-2 border-l-2")} />
            <span className={cn(corner, "right-2 bottom-2 border-r-2 border-b-2")} />
            {active && state.sent !== null && (
              <span key={state.sent} className="flash absolute inset-0 bg-white" />
            )}
          </div>
          <div className="flex shrink-0 items-center justify-between gap-2 bg-neutral-900 px-2.5 py-2 text-[0.6875rem] text-neutral-300">
            <span className="flex items-center gap-1.5">
              <span className="size-1.5 animate-blink rounded-full bg-red-500" />
              A picture every hour
            </span>
            <span className="text-neutral-500">
              next {clockOf(Math.floor(hourOf(state.clock)) + 1)}
            </span>
          </div>
          <div className="flex min-h-0 flex-1 flex-col px-2.5 pt-3 text-[0.6875rem]">
            <div className="flex items-baseline justify-between text-neutral-500">
              <span className="font-semibold text-neutral-300">Sent today</span>
              <span>{hours.length === 0 ? "Nothing yet" : hours.length}</span>
            </div>
            <ol className="mt-2 grid grid-cols-4 gap-1.5">
              {hours.map((hour) => {
                const newest = hour === hours.at(-1);
                return (
                  <li
                    key={hour}
                    className={cn(
                      "animate-in fade-in",
                      newest ? "text-emerald-400" : "text-neutral-500",
                    )}
                  >
                    <img
                      src={photo}
                      alt=""
                      className={cn(
                        "aspect-[4/3] w-full rounded-sm object-cover",
                        newest && "ring-2 ring-emerald-400",
                      )}
                      style={{ filter: lights[lightAt(hour)] }}
                    />
                    <span className="mt-1 flex items-center gap-0.5 text-[0.625rem]">
                      {newest && <Check className="size-2.5" />}
                      {clockOf(hour)}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
        <div className="flex h-11 shrink-0 items-center justify-center">
          <span className="size-7 rounded-full border-2 border-neutral-300" />
        </div>
        <span className="absolute top-full left-1/2 h-6 w-1.5 -translate-x-1/2 rounded-b bg-neutral-500" />
      </div>
    </div>
  );
}
