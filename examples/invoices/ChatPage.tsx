import { useEffect, useRef, useState } from "react";
import { ArrowDown, Ban } from "lucide-react";
import { botAvatar, ChatConversation, Squishmoji, StelisProvider } from "stelisjs/react";
import {
  chatBots,
  chatSetup,
  deliver,
  hostOf,
  socketOf,
  traceAnswer,
  type ChatBotId,
} from "./chat.ts";
import { cn } from "./lib/utils.ts";
import { Avatar } from "./People.tsx";
import {
  chatBetween,
  trace,
  type Entry,
  type Viewer,
} from "./story.ts";

function Face({ bot, size }: { bot: ChatBotId; size: number }) {
  return (
    <Squishmoji
      {...botAvatar(bot, chatBots[bot].avatar)}
      size={size}
      animOnHover
      style={{ display: "block", flexShrink: 0 }}
    />
  );
}

function EntryChip({ entry }: { entry: Entry }) {
  const refused = entry.refused !== undefined;
  return (
    <div
      className={cn(
        "flex w-full items-center gap-1.5 rounded-md border border-black/10 px-1.5 py-1",
        refused && "border-destructive/30 text-destructive",
      )}
    >
      <span
        className={cn(
          "flex size-4 shrink-0 items-center justify-center rounded-sm font-mono text-[0.5625rem] font-bold",
          entry.kind === "event"
            ? "bg-foreground text-background"
            : "border border-muted-foreground/60 text-muted-foreground",
          refused && "border-destructive/50 text-destructive",
        )}
      >
        {refused ? <Ban className="size-2.5" /> : entry.kind === "event" ? "E" : "C"}
      </span>
      <span className="min-w-0 flex-1 truncate font-mono text-[0.6875rem] leading-4">
        {entry.name}
        {refused && <span className="font-sans"> · refused</span>}
      </span>
      <span className="font-mono text-[0.625rem] leading-4 text-muted-foreground">
        #{entry.n}
      </span>
    </div>
  );
}

function TraceCard({ log }: { log: Entry[] }) {
  const entryOf = (key: string) => log.find((entry) => entry.key === key);
  return (
    <section className="mt-2.5 w-fit max-w-[35rem] animate-in rounded-[1.125rem] border border-(--stelis-chat-border) bg-(--stelis-chat-inset) px-3 py-1.5 text-[0.9375rem] leading-[1.375rem] text-(--stelis-chat-text) fade-in">
      <p>
        These are the {trace.steps.length} steps that led to the payment, with
        the command and events the log holds for each.
      </p>
      <ol className="mt-3">
        {trace.steps.map((step, index) => (
          <li key={step.command} className="flex gap-2.5">
            <div className="flex flex-col items-center">
              <Avatar actor={step.actor} className="size-6" />
              {index < trace.steps.length - 1 && (
                <span className="my-1 w-px flex-1 bg-black/15" />
              )}
            </div>
            <div className="min-w-0 flex-1 pb-1">
              <p className="font-medium">{step.text}</p>
              <div className="mt-1.5 space-y-1">
                {[step.command, ...step.events, step.refused]
                  .flatMap((key) => entryOf(key ?? "") ?? [])
                  .sort((one, other) => one.n - other.n)
                  .map((entry) => (
                    <EntryChip key={entry.key} entry={entry} />
                  ))}
              </div>
              {step.then !== undefined && (
                <p className="mt-2 mb-3 flex items-start gap-1 text-[0.8125rem] leading-snug text-muted-foreground">
                  <ArrowDown className="mt-0.5 size-3 shrink-0" />
                  {step.then}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function leaveScrollToUser(box: HTMLElement | null): boolean {
  const scrollers = box
    ?.querySelector("stelis-chat")
    ?.shadowRoot?.querySelectorAll<HTMLElement>(
      ".stelis-chat-messages, .stelis-chat-scroller",
    );
  for (const scroller of scrollers ?? []) {
    scroller.scrollTo = () => {};
  }
  return (scrollers?.length ?? 0) > 0;
}

function Conversation({
  viewer,
  bot,
  cursor,
  log,
}: {
  viewer: Viewer;
  bot: ChatBotId;
  cursor: number;
  log: Entry[];
}) {
  const [generation, setGeneration] = useState(0);
  const delivered = useRef(-1);
  const box = useRef<HTMLDivElement>(null);
  const name = `chat-${viewer}-${generation}`;

  useEffect(() => {
    const timer = setInterval(() => {
      if (leaveScrollToUser(box.current)) {
        clearInterval(timer);
      }
    }, 30);
    return () => clearInterval(timer);
  }, [bot, generation]);

  useEffect(() => {
    if (cursor < delivered.current) {
      delivered.current = -1;
      setGeneration(generation + 1);
      return;
    }
    let cancelled = false;
    void socketOf(name).then((socket) => {
      if (cancelled || cursor === delivered.current) {
        return;
      }
      leaveScrollToUser(box.current);
      if (delivered.current === -1) {
        deliver(socket, [...chatSetup, ...chatBetween(0, cursor)]);
        socket.caughtUp();
      } else {
        deliver(socket, chatBetween(delivered.current, cursor));
      }
      delivered.current = cursor;
    });
    return () => {
      cancelled = true;
    };
  }, [cursor, generation, name]);

  return (
    <div ref={box} className="h-full">
      <StelisProvider key={generation} url={hostOf(name)}>
        <ChatConversation
          key={bot}
          bot={bot}
          emptyMessage={`Message ${chatBots[bot].name} to start a conversation.`}
          renderEntry={(entry) =>
            entry.id === traceAnswer ? (
              <TraceCard log={log} />
            ) : undefined
          }
        />
      </StelisProvider>
    </div>
  );
}

export function ChatPage({
  viewer,
  cursor,
  log,
}: {
  viewer: Viewer;
  cursor: number;
  log: Entry[];
}) {
  const [bot, setBot] = useState<ChatBotId>("tracer");
  const ids = Object.keys(chatBots) as ChatBotId[];
  return (
    <div className="flex h-full min-h-0">
      <aside className="flex w-44 shrink-0 flex-col border-r bg-card @3xl:w-60">
        <h1 className="px-4 pt-4 pb-2 text-base font-semibold">Bots</h1>
        <ul className="space-y-0.5 px-2">
          {ids.map((id) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => setBot(id)}
                aria-current={id === bot ? "true" : undefined}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left hover:bg-muted/60",
                  id === bot && "bg-muted",
                )}
              >
                <Face bot={id} size={30} />
                <span className="min-w-0">
                  <span className="block text-sm font-medium">
                    {chatBots[id].name}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {chatBots[id].about}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </aside>
      <section className="flex min-w-0 flex-1 flex-col bg-white">
        <header className="flex items-center gap-2.5 border-b px-4 py-2.5">
          <Face bot={bot} size={30} />
          <div className="min-w-0">
            <div className="text-sm font-semibold">{chatBots[bot].name}</div>
            <div className="truncate text-xs text-muted-foreground">
              {chatBots[bot].about}
            </div>
          </div>
        </header>
        <div className="min-h-0 flex-1">
          <Conversation
            viewer={viewer}
            bot={bot}
            cursor={cursor}
            log={log}
          />
        </div>
      </section>
    </div>
  );
}
