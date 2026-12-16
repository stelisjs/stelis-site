import { CalendarDays, CloudSun, FileText, Mail, Watch } from "lucide-react";
import { sources, type SourceId } from "./story.ts";

const icons: Record<SourceId, typeof Mail> = {
  calendars: CalendarDays,
  mail: Mail,
  watch: Watch,
  weather: CloudSun,
  gp: FileText,
  physio: FileText,
  report: FileText,
  renewal: FileText,
};

export function Chips({ ids }: { ids: SourceId[] }) {
  return (
    <ul className="flex flex-wrap gap-1">
      {ids.map((id) => {
        const Icon = icons[id];
        return (
          <li
            key={id}
            className="flex items-center gap-1 rounded-md border bg-muted/60 px-1.5 py-0.5 font-mono text-[0.625rem] text-foreground"
          >
            <Icon className="size-3 shrink-0" /> {sources[id]}
          </li>
        );
      })}
    </ul>
  );
}
