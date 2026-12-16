import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, ZoomIn } from "lucide-react";
import { Chat, StelisProvider } from "stelisjs/react";
import { MockWebSocket } from "../shared/mock-web-socket.ts";
import { BotCard } from "./Bots.tsx";
import { Canvas, Node, around, type Rect } from "./Canvas.tsx";
import { bots, files, thumbnailRatio, type BotId, type FileKey } from "./files.ts";
import { EventLog, Happening } from "./Happening.tsx";
import { cn } from "./lib/utils.ts";
import { outbox, stelisUrl } from "./server.ts";
import {
  beatEnd,
  beats,
  channel,
  entriesOf,
  eventsBetween,
  lastPositionAt,
  logAt,
  placeAt,
  stepOf,
  typedMessage,
  type Place,
  type Typed,
} from "./story.ts";
import { TraceAnswer } from "./Trace.tsx";
import { Viewer } from "./Viewer.tsx";

const AUTOPLAY_MILLISECONDS = 3000;

type Focus = "whole" | "chat" | "bots";

const botIds = Object.keys(bots) as BotId[];

const chatWindow: Rect = { x: -80, y: 0, w: 900, h: 760 };
const logCard: Rect = { x: 930, y: 130, w: 400, h: 500 };
const chatWire = { d: "M 820 380 L 930 380", ends: [[820, 380], [930, 380]] as Array<[number, number]> };

function botRect(index: number): Rect {
  return { x: 1440, y: index * 196, w: 340, h: 172 };
}

function botWire(index: number): { d: string; ends: Array<[number, number]> } {
  const from = botRect(index).y + 86;
  const to = 290 + index * 60;
  return {
    d: `M 1440 ${from} C 1380 ${from} 1390 ${to} 1330 ${to}`,
    ends: [[1440, from], [1330, to]],
  };
}

const frames: Record<Focus, Rect> = {
  whole: around([chatWindow, logCard, ...botIds.map((_, index) => botRect(index))]),
  chat: around([chatWindow, logCard]),
  bots: around([logCard, ...botIds.map((_, index) => botRect(index))]),
};

const spoken = /Message|Reply/;

const arrow =
  "flex size-9 shrink-0 items-center justify-center rounded-xl hover:bg-white/10 disabled:opacity-30";

function initialBeat(): number {
  const beat =
    Number(new URLSearchParams(location.search).get("step") ?? 1) - 1;
  return Number.isInteger(beat) && beat >= 0 && beat < beats.length ? beat : 0;
}

async function socketAfter(count: number): Promise<MockWebSocket> {
  while (MockWebSocket.instances.length <= count) {
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  return MockWebSocket.last;
}

type PageStore = {
  commands: readonly string[];
  dispatch(type: string, payload: unknown): Promise<unknown>;
};

function pageStores(): PageStore[] {
  const host = globalThis as { __stelis__?: { stores: PageStore[] } };
  return host.__stelis__?.stores ?? [];
}

function show(place: Place) {
  localStorage.setItem("stelis.chat.selected", JSON.stringify(place));
  const chat = pageStores().findLast((store) =>
    store.commands.includes("stelis.ShowChat"),
  );
  void chat?.dispatch("stelis.ShowChat", { screen: "chat", ...place });
}

function reserveThumbnails() {
  for (const chat of document.querySelectorAll("stelis-chat")) {
    if (chat.shadowRoot && !chat.shadowRoot.querySelector("style[data-thumbnails]")) {
      const style = document.createElement("style");
      style.dataset.thumbnails = "";
      style.textContent = `.stelis-chat-image-attachment > img { width: 320px; max-width: 100%; aspect-ratio: ${thumbnailRatio}; }`;
      chat.shadowRoot.append(style);
    }
  }
}

async function fileOf(picture: HTMLImageElement): Promise<FileKey | undefined> {
  const drawn = await (await fetch(picture.src)).text();
  const key = /data-file="(\w+)"/.exec(drawn)?.[1];
  return Object.values(files).find((file) => file.key === key)?.key;
}

export function App() {
  const [beat, setBeat] = useState(initialBeat);
  const cursor = beatEnd(beat);
  const [connection, setConnection] = useState({ id: 0, sockets: 0 });
  const delivered = useRef(0);
  const shown = useRef("");
  const [opened, setOpened] = useState<FileKey | null>(null);
  const [typed, setTyped] = useState<Typed[]>([]);
  const typedCount = useRef(0);
  const [autoplay, setAutoplay] = useState(false);
  const [zooming, setZooming] = useState(false);

  const last = beats.length - 1;

  useEffect(() => {
    if (cursor < delivered.current) {
      delivered.current = 0;
      shown.current = "";
      setTyped([]);
      setConnection({
        id: connection.id + 1,
        sockets: MockWebSocket.instances.length,
      });
      return;
    }
    let cancelled = false;
    void socketAfter(connection.sockets).then((socket) => {
      if (cancelled || cursor <= delivered.current) {
        return;
      }
      reserveThumbnails();
      const first = delivered.current === 0;
      socket.deliver(...eventsBetween(delivered.current, cursor));
      delivered.current = cursor;
      if (first) {
        socket.caughtUp();
      }
      const place = placeAt(cursor);
      if (shown.current !== JSON.stringify(place)) {
        shown.current = JSON.stringify(place);
        setTimeout(() => show(place), first ? 150 : 0);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [cursor, connection]);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      const thumbnail = event
        .composedPath()
        .find(
          (node): node is HTMLButtonElement =>
            node instanceof HTMLButtonElement &&
            node.classList.contains("stelis-chat-image-attachment"),
        );
      const picture = thumbnail?.querySelector("img");
      if (!picture) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      void fileOf(picture).then((file) => {
        if (file !== undefined) {
          setOpened(file);
        }
      });
    }
    addEventListener("click", onClick, true);
    return () => removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    outbox.send = (content, channelId = channel) => {
      typedCount.current += 1;
      const messageId = `typed-${typedCount.current}`;
      const message = typedMessage(
        messageId,
        content,
        lastPositionAt(delivered.current) + typedCount.current / 1000,
        channelId,
      );
      MockWebSocket.last.deliver(...message.events);
      setTyped((earlier) => [
        ...earlier,
        { index: logAt(delivered.current).length, entries: message.entries },
      ]);
      return messageId;
    };
  }, []);

  function go(next: number) {
    setBeat(next);
    setOpened(null);
    history.replaceState(null, "", next === 0 ? location.pathname : `?step=${next + 1}`);
  }

  function forward() {
    if (beat < last) {
      go(beat + 1);
    }
  }

  function back() {
    if (beat > 0) {
      go(beat - 1);
    }
  }

  useEffect(() => {
    if (!autoplay) {
      return;
    }
    if (beat === last) {
      setAutoplay(false);
      return;
    }
    const timer = setTimeout(() => go(beat + 1), AUTOPLAY_MILLISECONDS);
    return () => clearTimeout(timer);
  }, [autoplay, beat]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const field = event
        .composedPath()
        .find(
          (node): node is HTMLTextAreaElement | HTMLInputElement =>
            node instanceof HTMLTextAreaElement ||
            node instanceof HTMLInputElement,
        );
      if (field !== undefined && field.value !== "") {
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        forward();
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        back();
      }
    }
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  const log = logAt(cursor, typed);
  const current = entriesOf(beat);
  const driver = beats[beat]?.driver ?? null;
  const acting = [driver?.actor, driver?.also];
  const names = log.filter((entry) => current.has(entry.key)).map((entry) => entry.name);
  const talking =
    driver?.actor === "you" || names.some((name) => spoken.test(name));
  const acted: Focus =
    driver === null || names.includes("stelis.BotCreated")
      ? "whole"
      : talking
        ? "chat"
        : "bots";
  const focus = zooming ? acted : "whole";

  return (
    <div className="relative h-screen overflow-hidden bg-neutral-300">
      <div className="absolute inset-0">
        <Canvas
          beat={beat}
          focus={focus}
          frame={frames[focus]}
          wires={[
            { ...chatWire, live: acted === "chat" },
            ...botIds.map((bot, index) => ({
              ...botWire(index),
              live: acting.includes(bot),
            })),
          ]}
        >
          <Node rect={chatWindow} live={acted === "chat"}>
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-black/10 bg-card shadow-xl">
              <div className="flex items-center gap-3 border-b bg-card px-3 py-2">
                <span className="flex gap-1.5">
                  <span className="size-2.5 rounded-full bg-neutral-300" />
                  <span className="size-2.5 rounded-full bg-neutral-300" />
                  <span className="size-2.5 rounded-full bg-neutral-300" />
                </span>
                <span className="min-w-0 flex-1 truncate rounded-md bg-muted px-2 py-0.5 text-center font-mono text-[0.6875rem] text-muted-foreground">
                  localhost:1236/chat
                </span>
              </div>
              <div className="min-h-0 flex-1">
                <StelisProvider
                  key={connection.id}
                  url={stelisUrl}
                  token="prototype"
                >
                  <Chat launcher="page" navigation={false} />
                </StelisProvider>
              </div>
            </div>
          </Node>
          <Node rect={logCard}>
            <EventLog
              log={log}
              current={current}
              onGo={(key) => {
                const step = stepOf(key);
                if (step !== undefined && step !== beat) {
                  go(step);
                }
              }}
            />
          </Node>
          {botIds.map((bot, index) => (
            <Node key={bot} rect={botRect(index)} live={acting.includes(bot)}>
              <BotCard bot={bot} log={log} />
            </Node>
          ))}
        </Canvas>
        <div className="fixed top-3 right-3 z-40 w-80">
          <Happening driver={driver} />
        </div>
      </div>
      <TraceAnswer connection={connection.id} log={log} />
      {opened !== null && (
        <Viewer file={opened} onClose={() => setOpened(null)} />
      )}

      <div className="fixed inset-x-0 bottom-3 z-50 flex justify-center px-3">
        <div className="flex items-center gap-1 rounded-2xl bg-neutral-900 p-2 text-neutral-100 shadow-2xl ring-1 ring-white/10">
          <button
            type="button"
            onClick={back}
            disabled={beat === 0}
            aria-label="Previous step"
            className={arrow}
          >
            <ChevronLeft className="size-4" />
          </button>
          <span className="min-w-14 text-center font-mono text-xs text-neutral-300">
            {beat + 1} / {last + 1}
          </span>
          <button
            type="button"
            onClick={forward}
            disabled={beat === last}
            aria-label="Next step"
            className={arrow}
          >
            <ChevronRight className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => setZooming(!zooming)}
            aria-label="Zoom to the acting part"
            aria-pressed={zooming}
            title={
              zooming
                ? "Keep the whole canvas in view"
                : "Zoom to the part that is acting"
            }
            className={cn(
              arrow,
              zooming && "bg-white text-neutral-900 hover:bg-neutral-200",
            )}
          >
            <ZoomIn className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => setAutoplay(!autoplay)}
            aria-label="Autoplay"
            aria-pressed={autoplay}
            title={autoplay ? "Stop autoplay" : "Go to the next step every few seconds"}
            className={cn(
              arrow,
              autoplay && "bg-white text-neutral-900 hover:bg-neutral-200",
            )}
          >
            {autoplay ? <Pause className="size-4" /> : <Play className="size-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
