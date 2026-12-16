import { BOT_SESSION_RUN_TYPE } from "stelisjs/react";
import {
  attachmentOf,
  bots,
  files,
  type BotId,
  type FileKey,
} from "./files.ts";

export const channel = "release-2-4";

export type Sent = Record<string, unknown>;
export type Actor = "you" | BotId;
export type Place = { channel: string } | { bot: BotId };

export type Entry = {
  n: number;
  key: string;
  kind: "command" | "event";
  name: string;
  actor: Actor;
  detail: string;
  cause?: string;
  session?: boolean;
};

export type Draft = Omit<Entry, "n">;
export type Typed = { index: number; entries: Draft[] };
type Part = { events: Sent[]; entries: Draft[] };

type Tick = Part & {
  beat: number;
  place?: Place;
};

export type Driver = { actor: Actor; also?: Actor; text: string };

export type Beat = {
  driver: Driver | null;
  until?: string;
};

const walk: Array<[until: string, actor: Actor, text: string, also?: Actor]> = [
  ["channel", "you", "You have made four bots, each in a folder of its own, and opened #release-2-4 with three of them. Bots and channels are events in the log too."],
  ["m1", "you", "You ask Scribe what is in 2.4. Your message is a command, and the event it stores mentions Scribe."],
  ["scribe-1", "scribe", "The mention starts a session for Scribe in its folder, the app's repository."],
  ["s1", "scribe", "Scribe uses its changelog skill."],
  ["s2", "scribe", "It reads the commits since the last release."],
  ["s3", "scribe", "It writes the release notes into the app's repository."],
  ["scribe-1:end", "scribe", "Scribe replies with the file and mentions Docs and Herald. Its session ends."],
  ["herald-1", "docs", "The reply mentions two bots, so two sessions start, each in its own folder. Nobody asked them.", "herald"],
  ["h1", "docs", "Docs and Herald both read Scribe's file.", "herald"],
  ["h2", "docs", "Each uses a skill of its own: Docs its upgrade guide, Herald its announcement.", "herald"],
  ["d3", "docs", "Docs builds the page with the docs site's theme."],
  ["docs-1:end", "docs", "Docs replies with the upgrade guide. Its session ends."],
  ["h4", "herald", "Herald writes a launch page from the marketing site's components, then a one-pager for sales."],
  ["herald-1:end", "herald", "Herald replies with both files. Its session ends."],
  ["m5", "you", "You correct one fact: single sign-on is Enterprise only."],
  ["scribe-2", "scribe", "The mention starts a new session for Scribe."],
  ["s4", "scribe", "Scribe edits the release notes."],
  ["scribe-2:end", "scribe", "Scribe posts the notes again and mentions Herald, whose files repeat that line."],
  ["herald-2", "herald", "That mention starts a session for Herald. Docs is not mentioned, so nothing starts for it."],
  ["h6", "herald", "Herald edits the launch page and makes the one-pager again."],
  ["herald-2:end", "herald", "Herald replies with the second version of both files."],
  ["m8", "you", "Later, in a direct message, you ask Tracer why the sales sheet changed."],
  ["tracer-1", "tracer", "The message starts a session for Tracer, which lives in the Stelis project."],
  ["t2", "tracer", "Tracer reads the stored log and traces the sales sheet back to the message that caused it."],
  ["tracer-1:end", "tracer", "Tracer answers with the three steps that led to the new sales sheet."],
];

export const beats: Beat[] = [
  ...walk.map(([until, actor, text, also]) => ({
    until,
    driver: { actor, text, ...(also === undefined ? {} : { also }) },
  })),
];

export function directOf(bot: BotId): string {
  return `${bot}-direct`;
}

const tracerMessages = directOf("tracer");

function label(where: string): string {
  return where === channel ? `#${channel}` : "direct message with Tracer";
}

const base = new Date("2026-12-14T09:02:00").getTime();
let position = 0;

function sent(type: string, payload: Sent, runId?: string): Sent {
  position += 1;
  return {
    id: `e-${position}`,
    kind: "event",
    type,
    payload,
    correlationId: `c-${position}`,
    origin: "prototype",
    timestamp: new Date(base + position * 15_000).toISOString(),
    position,
    streamId: "$all",
    ...(runId === undefined ? {} : { runId }),
  };
}

function names(ids: BotId[]): string {
  return ids.map((id) => bots[id].name).join(", ");
}

function join(...parts: Part[]): Part {
  return {
    events: parts.flatMap((part) => part.events),
    entries: parts.flatMap((part) => part.entries),
  };
}

function asked(
  messageId: string,
  content: string,
  mentions: BotId[],
  where = channel,
): Part {
  return {
    events: [
      sent("stelis.ChannelMessageReceived", {
        channelId: where,
        messageId,
        content,
        mentions,
      }),
    ],
    entries: [
      {
        key: `${messageId}:send`,
        kind: "command",
        name: "stelis.SendChannelMessage",
        actor: "you",
        detail: content,
      },
      {
        key: messageId,
        kind: "event",
        name: "stelis.ChannelMessageReceived",
        actor: "you",
        detail:
          mentions.length === 0
            ? label(where)
            : `${label(where)} · mentions ${names(mentions)}`,
        cause: `${messageId}:send`,
      },
    ],
  };
}

function started(
  bot: BotId,
  runId: string,
  cause: string,
  where = channel,
): Part {
  return {
    events: [
      sent("stelis.RunStarted", {
        runId,
        runType: BOT_SESSION_RUN_TYPE,
        tags: { channelId: where, bot },
      }),
    ],
    entries: [
      {
        key: runId,
        kind: "event",
        name: "stelis.RunStarted",
        actor: bot,
        detail: `${bots[bot].name}'s session in ${bots[bot].folder.replace("/Users/dana", "~")}`,
        cause,
        session: true,
      },
    ],
  };
}

function tool(
  bot: BotId,
  runId: string,
  callId: string,
  summary: string,
  where: string,
): Part {
  return {
    events: [
      sent(
        "stelis.ChannelToolStarted",
        {
          channelId: where,
          bot,
          callId,
          tool: summary.split(":")[0] ?? summary,
          summary,
        },
        runId,
      ),
    ],
    entries: [
      {
        key: callId,
        kind: "event",
        name: "stelis.ChannelToolStarted",
        actor: bot,
        detail: summary,
        cause: runId,
        session: true,
      },
    ],
  };
}

function finished(
  bot: BotId,
  runId: string,
  callId: string,
  where = channel,
): Part {
  return {
    events: [
      sent(
        "stelis.ChannelToolFinished",
        { channelId: where, bot, callId, durationMs: 900 },
        runId,
      ),
    ],
    entries: [],
  };
}

function replied(
  bot: BotId,
  runId: string,
  messageId: string,
  content: string,
  mentions: BotId[],
  attached: FileKey[],
  where = channel,
  note?: string,
): Part {
  const filenames = attached.map((key) => files[key].filename).join(", ");
  const carried =
    attached.length === 0
      ? label(where)
      : `${label(where)} · ${attached.length} ${attached.length === 1 ? "file" : "files"}`;
  return {
    events: [
      sent(
        "stelis.ChannelMessageSent",
        {
          channelId: where,
          authorId: bot,
          messageId,
          content,
          mentions,
          attachments: attached.map(attachmentOf),
          done: true,
        },
        runId,
      ),
      sent("stelis.RunSucceeded", { runId, data: {} }),
    ],
    entries: [
      {
        key: `${messageId}:send`,
        kind: "command",
        name: "stelis.SendBotReply",
        actor: bot,
        detail: note ?? filenames,
        cause: runId,
      },
      {
        key: messageId,
        kind: "event",
        name: "stelis.ChannelMessageSent",
        actor: bot,
        detail:
          mentions.length === 0
            ? carried
            : `${label(where)} · mentions ${names(mentions)}`,
        cause: `${messageId}:send`,
      },
      {
        key: `${runId}:end`,
        kind: "event",
        name: "stelis.RunSucceeded",
        actor: bot,
        detail: `${bots[bot].name}'s session`,
        cause: runId,
        session: true,
      },
    ],
  };
}

function step(
  beat: number,
  bot: BotId,
  runId: string,
  callId: string,
  summary: string,
  previous?: string,
  where = channel,
): Tick {
  return {
    beat,
    ...join(
      ...(previous === undefined
        ? []
        : [finished(bot, runId, previous, where)]),
      tool(bot, runId, callId, summary, where),
    ),
  };
}

const everyBot = Object.keys(bots) as BotId[];

const created: Part = {
  events: [
    ...everyBot.map((id) =>
      sent("stelis.BotCreated", {
        id,
        name: bots[id].name,
        template: "claude",
        config: {},
        avatar: bots[id].avatar,
        folder: bots[id].folder,
      }),
    ),
    sent("stelis.ChannelOpened", {
      channelId: channel,
      name: channel,
      bots: [
        { bot: "scribe", notify: "mentions" },
        { bot: "docs", notify: "mentions" },
        { bot: "herald", notify: "mentions" },
      ],
      topic: "Beacon 2.4 ships on Thursday 17 December.",
    }),
    ...everyBot.map((id) =>
      sent("stelis.ChannelOpened", {
        channelId: directOf(id),
        name: id,
        bots: [{ bot: id, notify: "all" }],
        direct: true,
      }),
    ),
  ],
  entries: [
    ...everyBot.map(
      (id): Draft => ({
        key: `bot:${id}`,
        kind: "event",
        name: "stelis.BotCreated",
        actor: id,
        detail: bots[id].folder.replace("/Users/dana", "~"),
      }),
    ),
    {
      key: "channel",
      kind: "event",
      name: "stelis.ChannelOpened",
      actor: "you",
      detail: `#${channel} · Scribe, Docs, Herald`,
    },
  ],
};

const earlier: Tick[] = [
  { beat: 0, ...created, place: { channel } },

  {
    beat: 1,
    ...asked("m1", "@scribe we're cutting 2.4 on Thursday. What's in it?", ["scribe"]),
  },
  { beat: 1, ...started("scribe", "scribe-1", "m1") },
  step(1, "scribe", "scribe-1", "s1", "Skill: changelog"),
  step(1, "scribe", "scribe-1", "s2", "Bash: git log v2.3.0..HEAD --oneline", "s1"),
  step(1, "scribe", "scribe-1", "s3", "Write: docs/releases/release-notes-2.4.md", "s2"),
  {
    beat: 1,
    ...join(
      finished("scribe", "scribe-1", "s3"),
      replied(
        "scribe",
        "scribe-1",
        "m2",
        "47 commits since v2.3.0 come to 12 changes: 3 new, 4 improved, 4 fixed and 1 breaking. The breaking one renames a config key.\n\n@docs the rename needs an upgrade guide. @herald the notes are ready for the announcement.",
        ["docs", "herald"],
        ["notes1"],
      ),
    ),
  },

  {
    beat: 2,
    ...join(started("docs", "docs-1", "m2"), started("herald", "herald-1", "m2")),
  },
  step(2, "docs", "docs-1", "d1", "Read: release-notes-2.4.md"),
  step(2, "herald", "herald-1", "h1", "Read: release-notes-2.4.md"),
  step(2, "docs", "docs-1", "d2", "Skill: upgrade-guide", "d1"),
  step(2, "herald", "herald-1", "h2", "Skill: announce", "h1"),
  step(2, "docs", "docs-1", "d3", "Bash: pnpm docs build upgrade/2.4", "d2"),
  {
    beat: 2,
    ...join(
      finished("docs", "docs-1", "d3"),
      replied(
        "docs",
        "docs-1",
        "m3",
        "The upgrade guide for the renamed key, built with the docs theme. It is on the branch `upgrade-2.4` of the docs repository, not published.",
        [],
        ["guide"],
      ),
    ),
  },
  step(2, "herald", "herald-1", "h3", "Write: mockups/launch-page.html", "h2"),
  step(2, "herald", "herald-1", "h4", "Skill: one-pager", "h3"),
  {
    beat: 2,
    ...join(
      finished("herald", "herald-1", "h4"),
      replied(
        "herald",
        "herald-1",
        "m4",
        "A launch page built from the site's own components, and a one-pager for sales. I led with maintenance windows, SMS and single sign-on.",
        [],
        ["launch1", "sheet1"],
      ),
    ),
  },

  {
    beat: 3,
    ...asked("m5", "@scribe single sign-on is Enterprise only. Fix that.", ["scribe"]),
  },
  { beat: 3, ...started("scribe", "scribe-2", "m5") },
  step(3, "scribe", "scribe-2", "s4", "Edit: docs/releases/release-notes-2.4.md"),
  {
    beat: 3,
    ...join(
      finished("scribe", "scribe-2", "s4"),
      replied(
        "scribe",
        "scribe-2",
        "m6",
        "Fixed: the notes now say single sign-on is on the Enterprise plan.\n\n@herald that line is in both of your files. The upgrade guide does not mention it.",
        ["herald"],
        ["notes2"],
      ),
    ),
  },
  { beat: 3, ...started("herald", "herald-2", "m6") },
  step(3, "herald", "herald-2", "h5", "Edit: mockups/launch-page.html"),
  step(3, "herald", "herald-2", "h6", "Skill: one-pager", "h5"),
  {
    beat: 3,
    ...join(
      finished("herald", "herald-2", "h6"),
      replied(
        "herald",
        "herald-2",
        "m7",
        "Both redone. The launch page marks single sign-on as Enterprise, and the one-pager's plan table shows it on Enterprise only.",
        [],
        ["launch2", "sheet2"],
      ),
    ),
  },
];

const numbers = new Map(
  earlier
    .flatMap((tick) => tick.entries)
    .map((entry, index) => [entry.key, index + 1]),
);

export type TraceStep = {
  actor: Actor;
  text: string;
  entries: string[];
  then?: string;
};

export const traceMark = "The steps, from the log.";

export const trace: {
  verdict: string;
  steps: TraceStep[];
  closing: string;
} = {
  verdict: "It changed because of one message of yours, two sessions later.",
  steps: [
    {
      actor: "you",
      text: "You wrote that single sign-on is Enterprise only.",
      entries: ["m5:send", "m5"],
      then: "The message mentions Scribe, so a session started for it.",
    },
    {
      actor: "scribe",
      text: "Scribe edited the release notes and posted them again.",
      entries: ["scribe-2", "s4", "m6:send", "m6"],
      then: "Its reply mentions Herald, so a session started for Herald.",
    },
    {
      actor: "herald",
      text: "Herald edited the launch page, made the one-pager again and posted both files.",
      entries: ["herald-2", "h5", "h6", "m7:send", "m7"],
    },
  ],
  closing:
    "Scribe's second reply does not mention Docs, so no session started for it and the upgrade guide is the first version.",
};

const scripted: Tick[] = [
  ...earlier,
  {
    beat: 4,
    events: [],
    entries: [],
    place: { bot: "tracer" },
  },
  {
    beat: 4,
    ...asked(
      "m8",
      "Why did the sales sheet in #release-2-4 change?",
      [],
      tracerMessages,
    ),
  },
  { beat: 4, ...started("tracer", "tracer-1", "m8", tracerMessages) },
  step(
    4,
    "tracer",
    "tracer-1",
    "t1",
    "ReadLog: entries about sales-one-pager.pdf",
    undefined,
    tracerMessages,
  ),
  step(
    4,
    "tracer",
    "tracer-1",
    "t2",
    `TraceEntry: ${numbers.get("m7")}, back to a person`,
    "t1",
    tracerMessages,
  ),
  {
    beat: 4,
    ...join(
      finished("tracer", "tracer-1", "t2", tracerMessages),
      {
        events: [
          sent(
            "stelis.ChannelMessageSent",
            {
              channelId: tracerMessages,
              authorId: "tracer",
              messageId: "m9-verdict",
              content: trace.verdict,
              mentions: [],
            },
            "tracer-1",
          ),
        ],
        entries: [],
      },
      replied(
        "tracer",
        "tracer-1",
        "m9",
        traceMark,
        [],
        [],
        tracerMessages,
        `a trace of ${trace.steps.length} steps`,
      ),
    ),
  },
];

let at = 0;
const ticks = scripted.map((tick) => {
  const beat = at;
  if (tick.entries.some((entry) => entry.key === beats[at]?.until)) {
    at += 1;
  }
  return { ...tick, beat };
});

if (at !== beats.length) {
  throw new Error(`The walk stopped at "${beats[at]?.until}".`);
}

export function beatEnd(beat: number): number {
  return ticks.filter((tick) => tick.beat <= beat).length;
}

export function eventsBetween(from: number, to: number): Sent[] {
  return ticks.slice(from, to).flatMap((tick) => tick.events);
}

export function logAt(cursor: number, typed: Typed[] = []): Entry[] {
  const scripted = ticks.slice(0, cursor).flatMap((tick) => tick.entries);
  const merged: Draft[] = [];
  scripted.forEach((entry, index) => {
    for (const each of typed) {
      if (each.index === index) {
        merged.push(...each.entries);
      }
    }
    merged.push(entry);
  });
  for (const each of typed) {
    if (each.index >= scripted.length) {
      merged.push(...each.entries);
    }
  }
  return merged.map((entry, index) => ({ ...entry, n: index + 1 }));
}

export function lastPositionAt(cursor: number): number {
  return eventsBetween(0, cursor).reduce(
    (latest, event) => Math.max(latest, Number(event.position)),
    0,
  );
}

export function typedMessage(
  messageId: string,
  content: string,
  position: number,
  where: string,
): Part {
  const mentions = everyBot.filter((id) =>
    new RegExp(`@(${id}|${bots[id].name})\\b`, "i").test(content),
  );
  return {
    events: [
      {
        id: messageId,
        kind: "event",
        type: "stelis.ChannelMessageReceived",
        payload: { channelId: where, messageId, content, mentions },
        correlationId: messageId,
        origin: "prototype",
        timestamp: new Date().toISOString(),
        position,
        streamId: "$all",
      },
    ],
    entries: [
      {
        key: `${messageId}:send`,
        kind: "command",
        name: "stelis.SendChannelMessage",
        actor: "you",
        detail: content,
      },
      {
        key: messageId,
        kind: "event",
        name: "stelis.ChannelMessageReceived",
        actor: "you",
        detail:
          where !== channel
            ? "direct message"
            : mentions.length === 0
              ? `#${channel}`
              : `#${channel} · mentions ${names(mentions)}`,
        cause: `${messageId}:send`,
      },
    ],
  };
}

export function placeAt(cursor: number): Place {
  return (
    ticks.slice(0, cursor).findLast((tick) => tick.place)?.place ?? { channel }
  );
}

export function stepOf(key: string): number | undefined {
  return ticks.find((tick) => tick.entries.some((entry) => entry.key === key))
    ?.beat;
}

export function entriesOf(beat: number): Set<string> {
  return new Set(
    ticks.flatMap((tick) =>
      tick.beat === beat ? tick.entries.map((entry) => entry.key) : [],
    ),
  );
}
