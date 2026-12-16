import { Camera, Server, Smartphone } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "./lib/utils.ts";
import { places, type Place } from "./story.ts";

const icons = { camera: Camera, server: Server, phone: Smartphone };

export function Device({
  place,
  active,
  className,
  children,
}: {
  place: Place;
  active: boolean;
  className?: string;
  children: ReactNode;
}) {
  const Icon = icons[place];
  return (
    <section className={cn("flex min-h-0 min-w-0 flex-col gap-1.5", className)}>
      <header
        className={cn(
          "flex items-center gap-1.5 px-1 text-xs text-neutral-600",
          active && "text-neutral-950",
        )}
      >
        <Icon className="size-3.5 shrink-0" />
        <h2 className="shrink-0 font-semibold">{places[place].name}</h2>
        <span className="truncate text-neutral-600">{places[place].note}</span>
      </header>
      {children}
    </section>
  );
}

export const activeRing = "ring-[3px] ring-selected";
