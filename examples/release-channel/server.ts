import { bots, files, type BotId } from "./files.ts";

const real = window.fetch.bind(window);

function json(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    headers: { "content-type": "application/json" },
  });
}

export const stelisUrl = "http://stelis.test";

export const outbox = {
  send: (_content: string, _channelId?: string): string => "unsent",
};

let commands = 0;

function handled(type: string, payload: unknown, result: unknown): Response {
  commands += 1;
  return json({
    command: {
      id: `command-${commands}`,
      kind: "command",
      type,
      payload,
      correlationId: `command-${commands}`,
      origin: "prototype",
      timestamp: new Date().toISOString(),
      position: 0,
      streamId: "$all",
    },
    caused: [],
    status: "done",
    result,
  });
}

export async function answer(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const url = new URL(input instanceof Request ? input.url : String(input));
  if (url.origin !== stelisUrl) {
    return real(input, init);
  }
  const attachment = /\/attachments\/([^/]+)$/.exec(url.pathname);
  if (attachment) {
    const file = Object.values(files).find(
      (each) => each.attachmentId === attachment[1],
    );
    return new Response(file?.thumbnail, {
      status: file ? 200 : 404,
      headers: { "content-type": "image/svg+xml" },
    });
  }
  if (url.pathname === "/api/commands" && init?.method === "POST") {
    const { type, payload } = JSON.parse(String(init.body)) as {
      type: string;
      payload: { channelId?: string; content?: string };
    };
    if (type === "stelis.SendChannelMessage") {
      return handled(type, payload, {
        channelId: payload.channelId,
        messageId: outbox.send(payload.content ?? "", payload.channelId),
      });
    }
    return handled(type, payload, {});
  }
  const query = /^\/api\/queries\/([^/]+)$/.exec(url.pathname);
  const type = query ? decodeURIComponent(query[1] ?? "") : undefined;
  if (type === "stelis.ListBots") {
    return json({
      bots: (Object.keys(bots) as BotId[]).map((id) => ({
        id,
        name: bots[id].name,
        avatar: bots[id].avatar,
        folder: bots[id].folder,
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
