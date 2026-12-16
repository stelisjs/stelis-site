import { Avatar } from "./People.tsx";
import { actors, type Driver } from "./story.ts";

export function Actions({ driver }: { driver: Driver | null }) {
  return (
    <section className="overflow-hidden rounded-xl border border-black/10 bg-card shadow-xl">
      <h2 className="px-4 pt-4 text-sm font-semibold">What is happening?</h2>
      <div className="h-36 px-4 pt-3">
        {driver === null ? (
          <div className="flex items-center gap-3">
            <span className="size-11 shrink-0 rounded-full border-2 border-dashed border-border" />
            <p className="text-sm text-muted-foreground">
              Nobody is acting. Emma and James have the invoice list open.
            </p>
          </div>
        ) : (
          <div key={driver.text} className="animate-in fade-in">
            <div className="flex items-center gap-3">
              <Avatar
                actor={driver.actor}
                className="size-11 text-sm ring-4 ring-selected/30"
              />
              <div className="min-w-0">
                <div className="text-sm font-semibold">
                  {actors[driver.actor].name}
                </div>
                <div className="text-xs text-muted-foreground">
                  {actors[driver.actor].role} · driving
                </div>
              </div>
            </div>
            <p className="mt-3 text-sm leading-snug">{driver.text}</p>
          </div>
        )}
      </div>
    </section>
  );
}
