import { Terminal, Workflow } from "lucide-react";
import { botAvatar, Squishmoji } from "stelisjs/react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "./components/ui/tooltip.tsx";
import { chatBots } from "./chat.ts";
import { cn } from "./lib/utils.ts";
import { actors, botAccess, type Actor } from "./story.ts";

const looks: Record<Actor, string> = {
  emma: "bg-amber-200 text-amber-950",
  james: "bg-sky-200 text-sky-950",
  payables: "",
  check: "bg-neutral-200 text-neutral-700",
  post: "bg-neutral-200 text-neutral-700",
  stelis: "bg-neutral-800 text-neutral-100",
  tracer: "",
};

function face(actor: Actor) {
  if (actor === "tracer" || actor === "payables") {
    return (
      <Squishmoji
        {...botAvatar(actor, chatBots[actor].avatar)}
        size="100%"
        animate={false}
        style={{ display: "block" }}
      />
    );
  }
  if (actor === "check" || actor === "post") {
    return <Terminal className="size-[58%]" />;
  }
  if (actor === "stelis") {
    return <Workflow className="size-[58%]" />;
  }
  return actors[actor].name
    .split(" ")
    .map((part) => part[0])
    .join("");
}

export function Avatar({
  actor,
  className,
}: {
  actor: Actor;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex size-6 shrink-0 items-center justify-center rounded-full text-[0.625rem] font-semibold",
        looks[actor],
        className,
      )}
    >
      {face(actor)}
    </span>
  );
}

export function Presence({ viewer }: { viewer: Actor }) {
  const present: Actor[] = ["emma", "james", "payables"];
  return (
    <div className="flex gap-1">
      {present.map((actor) => (
        <Tooltip key={actor}>
          <TooltipTrigger
            render={
              <span className="inline-flex rounded-full" tabIndex={0} />
            }
          >
            <Avatar actor={actor} />
          </TooltipTrigger>
          <TooltipContent side="bottom" className="block max-w-64 space-y-1">
            <div className="font-medium">
              {actors[actor].name} · {actors[actor].role}
              {actor === viewer ? " (you)" : ""}
            </div>
            {actor === "payables" && (
              <div className="space-y-0.5 font-mono text-[0.6875rem] opacity-80">
                <div>sends {botAccess.sends.join(", ")}</div>
                <div>asks {botAccess.asks.join(", ")}</div>
                <div>not given {botAccess.withheld.join(", ")}</div>
              </div>
            )}
          </TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}
