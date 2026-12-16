import { FolderGit2, Sparkles } from "lucide-react";
import { bots, type BotId } from "./files.ts";
import { Claude, Face, home } from "./Faces.tsx";
import { cn } from "./lib/utils.ts";
import type { Entry } from "./story.ts";

function sessionOf(log: Entry[], bot: BotId): { running: boolean; tools: string[] } | null {
  let session: { running: boolean; tools: string[] } | null = null;
  for (const entry of log) {
    if (entry.actor !== bot || !entry.session) {
      continue;
    }
    if (entry.name === "stelis.RunStarted") {
      session = { running: true, tools: [] };
    } else if (entry.name === "stelis.ChannelToolStarted") {
      session?.tools.push(entry.detail);
    } else if (session !== null) {
      session.running = false;
    }
  }
  return session;
}

export function BotCard({ bot: id, log }: { bot: BotId; log: Entry[] }) {
  const bot = bots[id];
  const session = sessionOf(log, id);
  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-black/10 bg-card shadow-xl">
      <header className="flex items-center gap-3 px-3.5 pt-3">
        <Face actor={id} size={36} />
        <div className="min-w-0">
          <h2 className="text-sm font-semibold">{bot.name}</h2>
          <p className="truncate text-xs text-muted-foreground">{bot.about}</p>
        </div>
      </header>
      <p className="flex items-center gap-1.5 px-3.5 pt-2 font-mono text-[0.6875rem] text-muted-foreground">
        <FolderGit2 className="size-3.5 shrink-0" />
        <span className="truncate">{home(bot.folder)}</span>
      </p>
      {session === null ? (
        <div className="mx-2 mt-2 mb-2 flex min-h-0 flex-1 flex-col justify-end gap-1.5 rounded-lg border border-dashed px-2.5 py-2 text-[0.6875rem] text-muted-foreground">
          <span className="flex flex-wrap items-center gap-1.5">
            <Sparkles className="size-3.5 shrink-0" />
            {bot.skills.map((skill) => (
              <span key={skill} className="rounded-full border px-1.5 py-px font-mono">
                {skill}
              </span>
            ))}
          </span>
          <span>No session yet</span>
        </div>
      ) : (
        <div className="mx-2 mt-2 mb-2 flex min-h-0 flex-1 animate-in flex-col justify-end overflow-hidden rounded-lg bg-neutral-950 px-2.5 py-2 font-mono text-[0.6875rem] leading-relaxed text-neutral-300 fade-in">
          {session.tools.slice(-2).map((tool, index) => (
            <span key={index} className="animate-in truncate fade-in">
              <span className="text-emerald-400">⏺</span> {tool}
            </span>
          ))}
          <span
            className={cn(
              "flex items-center gap-1.5",
              session.running ? "text-[#e8956f]" : "text-neutral-500",
            )}
          >
            <Claude size={12} />
            {session.running ? "Session running here" : "Session ended"}
          </span>
        </div>
      )}
    </section>
  );
}
