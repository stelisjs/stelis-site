import { Clock, Cpu, Laptop } from "lucide-react";
import { botAvatar, Squishmoji } from "stelisjs/react";
import { cn } from "./lib/utils.ts";
import { MODEL, actors, family, type Actor, type Person } from "./story.ts";

const looks: Record<Actor, string> = {
  tom: "bg-amber-200 text-amber-950",
  steward: "",
  mac: "bg-neutral-800 text-neutral-100",
  schedule: "bg-sky-200 text-sky-950",
};

function face(actor: Actor) {
  if (actor === "steward") {
    return (
      <Squishmoji
        {...botAvatar("steward", "curious-pebble")}
        size="100%"
        animate={false}
        style={{ display: "block" }}
      />
    );
  }
  if (actor === "mac") {
    return <Laptop className="size-[58%]" />;
  }
  if (actor === "schedule") {
    return <Clock className="size-[58%]" />;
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

export function LocalModel({ size }: { size: number }) {
  return (
    <span
      title={`Session on ${MODEL}, a model on Tom's Mac`}
      className="inline-flex shrink-0 items-center justify-center rounded-[28%] bg-teal-600 text-white"
      style={{ width: size, height: size }}
    >
      <Cpu style={{ width: size * 0.68, height: size * 0.68 }} />
    </span>
  );
}

export function Who({ people }: { people: Person[] }) {
  return (
    <span className="flex shrink-0 -space-x-0.5">
      {people.map((person) => (
        <span
          key={person}
          title={family[person].name}
          className={cn(
            "size-2 rounded-full ring-1 ring-card",
            family[person].dot,
          )}
        />
      ))}
    </span>
  );
}
