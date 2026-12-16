import { BOT_SESSION_RUN_TYPE } from "stelisjs/react";
import { MockWebSocket } from "../shared/mock-web-socket.ts";

export type Sent = Record<string, unknown>;

export const tracerChannel = "tracer-direct";
export const traceAnswer = "trace-answer";

const domain = ".stelis.test";
const started = new Date("2026-12-14T16:40:00").getTime();
let position = 0;

export function sent(type: string, payload: Sent, runId?: string): Sent {
  position += 1;
  return {
    id: `e-${position}`,
    kind: "event",
    type,
    payload,
    correlationId: `c-${position}`,
    origin: "prototype",
    timestamp: new Date(started + position * 15_000).toISOString(),
    position,
    streamId: "$all",
    ...(runId === undefined ? {} : { runId }),
  };
}

export function sessionStarted(runId: string): Sent {
  return sent("stelis.RunStarted", {
    runId,
    runType: BOT_SESSION_RUN_TYPE,
    tags: { channelId: tracerChannel, bot: "tracer" },
  });
}

export const chatBots = {
  tracer: {
    name: "Tracer",
    avatar: "curious-lion",
    about: "Answers from the event log",
  },
  payables: {
    name: "Payables",
    avatar: "happy-octagon",
    about: "Reads invoices and answers on them",
  },
  chaser: {
    name: "Chaser",
    avatar: "determined-triangle",
    about: "Reminds approvers of invoices waiting on them",
  },
  closer: {
    name: "Closer",
    avatar: "excited-flower",
    about: "Prepares the month-end close",
  },
} as const;

export type ChatBotId = keyof typeof chatBots;

const everyBot = Object.keys(chatBots) as ChatBotId[];

export const chatSetup: Sent[] = everyBot.flatMap((id) => [
  sent("stelis.BotCreated", {
    id,
    name: chatBots[id].name,
    template: "claude",
    config: {},
    avatar: chatBots[id].avatar,
    folder: "/Users/dana/code/books",
  }),
  sent("stelis.ChannelOpened", {
    channelId: `${id}-direct`,
    name: id,
    bots: [{ bot: id, notify: "all" }],
    direct: true,
  }),
]);

export function hostOf(name: string): string {
  return `http://${name}${domain}`;
}

export async function socketOf(name: string): Promise<MockWebSocket> {
  for (;;) {
    const socket = MockWebSocket.instances.find(
      (each) => !each.closed && each.url.includes(`${name}${domain}`),
    );
    if (socket) {
      return socket;
    }
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}

let highest = 0;
let typed = 0;

export function deliver(socket: MockWebSocket, events: Sent[]): void {
  for (const event of events) {
    highest = Math.max(highest, Number(event.position));
  }
  socket.deliver(...events);
}

function json(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    headers: { "content-type": "application/json" },
  });
}

const real = window.fetch.bind(window);

export async function answer(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const url = new URL(input instanceof Request ? input.url : String(input));
  if (!url.hostname.endsWith(domain)) {
    return real(input, init);
  }
  if (url.pathname === "/api/commands" && init?.method === "POST") {
    const { type, payload } = JSON.parse(String(init.body)) as {
      type: string;
      payload: { content?: string; channelId?: string };
    };
    typed += 1;
    const messageId = `typed-${typed}`;
    if (type === "stelis.SendChannelMessage") {
      const message = {
        ...sent("stelis.ChannelMessageReceived", {
          channelId: payload.channelId ?? tracerChannel,
          messageId,
          content: payload.content ?? "",
          mentions: [],
        }),
        position: highest + typed / 1000,
      };
      for (const socket of MockWebSocket.instances) {
        if (!socket.closed) {
          socket.deliver(message);
        }
      }
    }
    return json({
      command: { ...sent(type, payload), kind: "command", position: 0 },
      caused: [],
      status: "done",
      result: { channelId: payload.channelId ?? tracerChannel, messageId },
    });
  }
  const query = /^\/api\/queries\/([^/]+)$/.exec(url.pathname);
  const type = query ? decodeURIComponent(query[1] ?? "") : undefined;
  if (type === "stelis.ListBots") {
    return json({
      bots: everyBot.map((id) => ({
        id,
        name: chatBots[id].name,
        avatar: chatBots[id].avatar,
        template: "claude",
        config: {},
        version: 1,
      })),
    });
  }
  if (type === "stelis.ListBotTemplates") {
    return json({ templates: [] });
  }
  if (type === "stelis.ListWorkflows") {
    return json({ workflows: [] });
  }
  return json({ plugins: [], queuedMessageIds: [], status: "idle" });
}
