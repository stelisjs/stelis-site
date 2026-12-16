import { useEffect } from "react";
import { FileCode, FileText, X } from "lucide-react";
import { Button } from "./components/ui/button.tsx";
import { bots, files, type FileKey } from "./files.ts";
import { Face, home } from "./Faces.tsx";

export function Viewer({
  file,
  onClose,
}: {
  file: FileKey;
  onClose: () => void;
}) {
  const doc = files[file];
  const bot = bots[doc.bot];
  const Icon = doc.kind === "html" ? FileCode : FileText;

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-40 flex animate-in justify-center bg-black/55 px-10 pt-8 pb-24 fade-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-label={doc.filename}
        className="flex w-full max-w-5xl animate-in flex-col overflow-hidden rounded-xl bg-background shadow-2xl zoom-in-95"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex items-center gap-2 border-b bg-card px-3 py-2">
          <Icon className="size-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold">{doc.filename}</h2>
          {doc.version > 1 && (
            <span className="rounded-full bg-selected/25 px-2 py-0.5 text-[0.6875rem] font-medium">
              version {doc.version}
            </span>
          )}
          <span className="ml-2 flex min-w-0 flex-1 items-center gap-1.5 text-xs text-muted-foreground">
            <Face actor={doc.bot} size={18} />
            <span className="truncate">
              {bot.name} wrote this in{" "}
              <span className="font-mono text-[0.6875rem]">
                {home(bot.folder)}/{doc.path}
              </span>
            </span>
          </span>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Close the file"
            onClick={onClose}
          >
            <X />
          </Button>
        </header>
        {doc.kind === "pdf" && (
          <div className="flex items-center justify-center gap-3 bg-zinc-700 py-1 font-mono text-[0.6875rem] text-zinc-200">
            <span>1 / 1</span>
            <span>100%</span>
          </div>
        )}
        <iframe
          title={doc.filename}
          srcDoc={doc.document}
          sandbox=""
          className="min-h-0 w-full flex-1 bg-white"
        />
      </div>
    </div>
  );
}
