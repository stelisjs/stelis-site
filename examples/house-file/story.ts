export type Place = "online" | "laptop" | "phone";
export type Viewer = "maya" | "ben";
export type Actor = Viewer | "porter" | "laptop" | "discord";
export type Route = "list" | "fault";
export type PaperId = "manual" | "warranty" | "invoice";

export const actors: Record<Actor, { name: string; role: string }> = {
  maya: { name: "Maya Brooks", role: "Keeps the papers" },
  ben: { name: "Ben Brooks", role: "Lives here too" },
  porter: { name: "Porter", role: "Bot" },
  laptop: { name: "Maya's laptop", role: "Machine" },
  discord: { name: "Discord plugin", role: "Plugin" },
};

export const places: Record<Place, { name: string; note: string; at: string }> =
  {
    online: {
      name: "Online",
      note: "The house file",
      at: "online",
    },
    laptop: {
      name: "Maya's laptop",
      note: "At home. Her papers are here, so the agent runs here",
      at: "on Maya's laptop",
    },
    phone: {
      name: "Maya's phone",
      note: "Discord",
      at: "on her phone",
    },
  };

export const folder: Array<{ name: string; files: Array<{ name: string; paper?: PaperId }> }> = [
  {
    name: "boiler",
    files: [
      { name: "halden-28c-manual.pdf", paper: "manual" },
      { name: "halden-warranty.pdf", paper: "warranty" },
      { name: "ridgeway-invoice-2026-01.pdf", paper: "invoice" },
    ],
  },
  { name: "insurance", files: [{ name: "policy-2026.pdf" }] },
  { name: "mortgage", files: [{ name: "statement-2026-11.pdf" }] },
  { name: "roof", files: [{ name: "quote-storm-repair.pdf" }] },
  { name: "washing-machine", files: [{ name: "receipt-2021.pdf" }] },
];

export const papers: Record<PaperId, string> = {
  manual: "halden-28c-manual.pdf",
  warranty: "halden-warranty.pdf",
  invoice: "ridgeway-invoice-2026-01.pdf",
};

export type Entry = {
  n: number;
  key: string;
  kind: "command" | "event";
  name: string;
  actor: Actor;
  detail: string;
  session?: boolean;
};

export type Task = {
  title: string;
  note: string;
  due: string;
  by?: Actor;
};

export type Fault = {
  history: Array<{ when: string; text: string }>;
  waiting: string | null;
};

export type Message = {
  by: Actor;
  text: string;
  time?: string;
  photo?: boolean;
  via?: "discord";
  steps?: string[];
  papers?: PaperId[];
};

export type Line = {
  tag: "claim" | "session" | "tool" | "command" | "ended" | "discord";
  name?: string;
  text: string;
};

export type State = {
  log: Entry[];
  viewer: Viewer;
  route: Route;
  tasks: Task[];
  fault: Fault | null;
  chat: Message[];
  comments: Message[];
  discord: Message[];
  terminal: Line[];
  opened: PaperId[];
  draft: boolean;
  working: "chat" | "comments" | null;
  typing: boolean;
};

export const topUp = [
  "Find the filling loop under the boiler: two black levers.",
  "Open both until the gauge reads 1.2 bar.",
  "Close both. The display clears by itself.",
];

export type Driver = { actor: Actor; text: string };

export type Beat = {
  place: Place | null;
  driver: Driver | null;
  until?: string;
};

const walk: Array<[until: string, place: Place, actor: Actor, text: string]> = [
  ["ask", "online", "maya", "Maya asks Porter, in the house file's chat, when the boiler service is due and what it cost last time. The house file is online and so is its log: her question is stored there as a command."],
  ["asked", "laptop", "laptop", "The online app has no agent, and none of Maya's papers. Her laptop is connected to it as a machine, so it claims the command and handles it."],
  ["session1", "laptop", "porter", "The message starts a session for Porter on the laptop: Claude Code, in the folder where Maya keeps the papers of the house."],
  ["find", "laptop", "porter", "Porter searches the folder for the boiler. These files exist only on this laptop."],
  ["warranty1", "laptop", "porter", "It opens the installer's invoice and the warranty: serviced on 14 January for £95, and the warranty needs a service every 12 months."],
  ["taskAdded", "laptop", "porter", "Porter sends AddTask, a command of the house file app. Only this event goes online: the task, and none of the papers behind it."],
  ["ended1", "laptop", "porter", "Porter answers in the chat, and its session ends."],
  ["import", "phone", "maya", "Two days later the radiators are cold. Maya photographs the boiler's display and sends it to Porter on Discord. The Discord plugin on her laptop hears the message and sends ImportMessage."],
  ["received", "laptop", "discord", "The plugin downloads the picture and stores the message as an event. Online, it is in Maya's chat with Porter."],
  ["session2", "laptop", "porter", "The message starts a session for Porter. The laptop is upstairs, and nobody is sitting at it."],
  ["look", "laptop", "porter", "Porter opens the picture and reads the display: F22."],
  ["manual", "laptop", "porter", "A code like that means nothing without the manual, and the manual is a PDF in Maya's folder. Porter finds F22 on page 31: low water pressure."],
  ["logged", "laptop", "porter", "Porter records the fault in the house file with LogFault. Ben sees it online the moment it is stored."],
  ["ended2", "laptop", "porter", "Porter answers in the chat, and its session ends."],
  ["posted", "phone", "discord", "The Discord plugin reacts to the answer and posts it to Discord. Maya reads it standing at the boiler."],
  ["comment", "online", "ben", "The next morning Ben opens the fault online and comments: the pressure is down again. The comments are a channel on the page, and he mentions Porter."],
  ["session3", "laptop", "porter", "The laptop claims the comment, and the mention starts a session for Porter."],
  ["warranty2", "laptop", "porter", "Twice in two days is more than a top-up fixes. Porter checks the warranty: a leak and the expansion vessel are both covered."],
  ["draft", "laptop", "porter", "Porter writes a draft to the installer in Maya's Mail, with the invoice and the warranty attached. Only an agent on her laptop can do that."],
  ["updated", "laptop", "porter", "It updates the fault: a second drop, and an email that waits for Maya."],
  ["replied3", "laptop", "porter", "Porter answers under Ben's comment."],
  ["ended3", "phone", "porter", "The draft is Maya's to send, so Porter tells her on Discord. Then its session ends."],
];

export const beats: Beat[] = [
  { place: null, driver: null },
  ...walk.map(([until, place, actor, text]) => ({
    until,
    place,
    driver: { actor, text },
  })),
];

type Tick = { entry: Omit<Entry, "n">; apply?: (state: State) => void };

function command(
  key: string,
  actor: Actor,
  name: string,
  detail: string,
  apply?: (state: State) => void,
): Tick {
  return { entry: { key, kind: "command", name, actor, detail }, apply };
}

function event(
  key: string,
  actor: Actor,
  name: string,
  detail: string,
  apply?: (state: State) => void,
): Tick {
  return { entry: { key, kind: "event", name, actor, detail }, apply };
}

function inSession(tick: Tick): Tick {
  return { ...tick, entry: { ...tick.entry, session: true } };
}

function claimed(key: string): Tick {
  return event(key, "laptop", "stelis.CommandClaimed", "SendChannelMessage · by Maya's laptop", (state) => {
    state.terminal.push({ tag: "claim", text: "stelis.SendChannelMessage" });
  });
}

function sessionStarted(
  key: string,
  channel: State["working"],
  reason: string,
  typing = false,
): Tick {
  return inSession(
    event(key, "porter", "stelis.RunStarted", "bot session · Porter", (state) => {
      state.working = channel;
      state.typing = typing;
      state.opened = [];
      state.terminal.push({ tag: "session", text: reason });
    }),
  );
}

function tool(key: string, name: string, text: string, paper?: PaperId): Tick {
  return inSession(
    event(key, "porter", "stelis.ChannelToolStarted", `${name}: ${text}`, (state) => {
      state.terminal.push({ tag: "tool", name, text });
      if (paper !== undefined) {
        state.opened.push(paper);
      }
    }),
  );
}

function also(tick: Tick, more: (state: State) => void): Tick {
  return {
    ...tick,
    apply: (state) => {
      tick.apply?.(state);
      more(state);
    },
  };
}

function sent(name: string, text: string): (state: State) => void {
  return (state) => {
    state.terminal.push({ tag: "command", name, text });
  };
}

function ended(key: string, seconds: number): Tick {
  return inSession(
    event(key, "porter", "stelis.RunSucceeded", "bot session · Porter", (state) => {
      state.working = null;
      state.opened = [];
      state.terminal.push({ tag: "ended", text: `session ended after ${seconds} s` });
    }),
  );
}

const serviceQuestion =
  "When is the boiler service due, and what did it cost last time?";
const photoQuestion = "Heating is off and the boiler shows this. What do I do?";
const photoAnswer: Message = {
  by: "porter",
  time: "07:43",
  text: "F22 is low water pressure. From page 31 of your manual:",
  steps: topUp,
  papers: ["manual"],
};

const ticks: Tick[] = [
  command("ask", "maya", "stelis.SendChannelMessage", "direct message with Porter", (state) => {
    state.chat.push({ by: "maya", text: serviceQuestion });
  }),
  claimed("claimed1"),
  event("asked", "maya", "stelis.ChannelMessageReceived", "direct message with Porter"),
  sessionStarted("session1", "chat", "a message from Maya"),
  tool("find", "Grep", '"boiler" in ~/Documents/house'),
  tool("invoice1", "Read", "boiler/ridgeway-invoice-2026-01.pdf", "invoice"),
  tool("warranty1", "Read", "boiler/halden-warranty.pdf", "warranty"),
  command("addTask", "porter", "AddTask", "Boiler service · by 14 Jan 2027", sent("AddTask", "Boiler service · by 14 Jan 2027")),
  event("taskAdded", "porter", "TaskAdded", "Boiler service · by 14 Jan 2027", (state) => {
    state.tasks.unshift({
      title: "Boiler service",
      note: "Ridgeway Heating · £95 last time · keeps the warranty",
      due: "14 Jan",
      by: "porter",
    });
  }),
  command("reply1", "porter", "stelis.SendBotReply", "direct message with Maya", sent("SendBotReply", "direct message with Maya")),
  event("replied1", "porter", "stelis.ChannelMessageSent", "direct message with Maya", (state) => {
    state.chat.push({
      by: "porter",
      text: "Ridgeway Heating serviced it on 14 January 2026, for £95. The warranty runs to 2031 only if it is serviced every 12 months, so it is due by 14 January. I added it to the list.",
      papers: ["invoice", "warranty"],
    });
  }),
  ended("ended1", 37),

  command("import", "discord", "discord.ImportMessage", "from Maya · 1 picture", (state) => {
    state.discord.push({ by: "maya", time: "07:41", text: photoQuestion, photo: true });
    state.terminal.push({ tag: "discord", text: "a message from Maya with 1 picture" });
  }),
  event("received", "discord", "discord.MessageReceived", "boiler-display.jpg · direct message with Porter", (state) => {
    state.chat.push({ by: "maya", text: photoQuestion, photo: true, via: "discord" });
    state.terminal.push({ tag: "discord", text: "saved boiler-display.jpg" });
  }),
  sessionStarted("session2", "chat", "a message from Maya, on Discord", true),
  tool("look", "Read", "boiler-display.jpg"),
  tool("search", "Grep", '"F22" in boiler/halden-28c-manual.pdf'),
  tool("manual", "Read", "boiler/halden-28c-manual.pdf · page 31", "manual"),
  command("log", "porter", "LogFault", "Boiler showed F22", sent("LogFault", "Boiler showed F22 · low water pressure")),
  event("logged", "porter", "FaultLogged", "Boiler showed F22 · low water pressure", (state) => {
    state.fault = {
      history: [{ when: "15 Dec", text: "Heating off, display showed F22." }],
      waiting: null,
    };
  }),
  command("reply2", "porter", "stelis.SendBotReply", "direct message with Maya", sent("SendBotReply", "direct message with Maya")),
  event("replied2", "porter", "stelis.ChannelMessageSent", "direct message with Maya", (state) => {
    state.chat.push(photoAnswer);
  }),
  ended("ended2", 29),
  command("post", "discord", "discord.SendMessage", "to Maya", (state) => {
    state.terminal.push({ tag: "discord", text: "posting the answer to Maya" });
  }),
  event("posted", "discord", "discord.MessageSent", "to Maya", (state) => {
    state.typing = false;
    state.discord.push(photoAnswer);
  }),

  command("comment", "ben", "stelis.SendChannelMessage", "comments on Boiler showed F22", (state) => {
    state.viewer = "ben";
    state.route = "fault";
    state.comments.push({
      by: "ben",
      text: "@Porter it was down to 0.4 bar again this morning. I topped it up.",
    });
  }),
  claimed("claimed3"),
  event("commented", "ben", "stelis.ChannelMessageReceived", "comments on Boiler showed F22 · mentions Porter"),
  sessionStarted("session3", "comments", "a mention by Ben"),
  tool("warranty2", "Read", "boiler/halden-warranty.pdf", "warranty"),
  also(tool("draft", "Bash", "osascript · new draft in Mail, 2 attachments", "invoice"), (state) => {
    state.draft = true;
  }),
  command("update", "porter", "UpdateFault", "second drop · email to the installer drafted", sent("UpdateFault", "second drop · email drafted")),
  event("updated", "porter", "FaultUpdated", "second drop · email to the installer drafted", (state) => {
    state.fault?.history.push({
      when: "16 Dec",
      text: "Down to 0.4 bar again. Ben topped it up.",
    });
    if (state.fault) {
      state.fault.waiting = "Email to Ridgeway Heating is drafted. Maya has to send it.";
    }
  }),
  command("reply3", "porter", "stelis.SendBotReply", "comments on Boiler showed F22", sent("SendBotReply", "comments on Boiler showed F22")),
  event("replied3", "porter", "stelis.ChannelMessageSent", "comments on Boiler showed F22", (state) => {
    state.comments.push({
      by: "porter",
      text: "Twice in two days is more than a top-up fixes: a leak or the expansion vessel, and the warranty covers both. I drafted an email to Ridgeway Heating in Maya's Mail with the invoice and the warranty attached. Maya, it is yours to send.",
      papers: ["warranty", "invoice"],
    });
  }),
  command("tell", "porter", "discord.SendMessage", "to Maya", sent("discord.SendMessage", "to Maya")),
  event("told", "porter", "discord.MessageSent", "to Maya", (state) => {
    state.discord.push({
      by: "porter",
      time: "08:16",
      text: "Ben says the boiler was down to 0.4 bar again this morning. That needs the installer, and it is under warranty. There is a draft to Ridgeway Heating in your Mail, with the invoice and the warranty attached. Read it and send it.",
    });
  }),
  ended("ended3", 44),
];

function stepsOf(): number[] {
  let step = 1;
  const steps = ticks.map((tick) => {
    const beat = step;
    if (tick.entry.key === beats[step]?.until) {
      step += 1;
    }
    return beat;
  });
  if (step !== beats.length) {
    throw new Error(`The walk stopped at "${beats[step]?.until}".`);
  }
  return steps;
}

const steps = stepsOf();

export function fold(beat: number): State {
  const state: State = {
    log: [],
    viewer: "maya",
    route: "list",
    tasks: [
      { title: "Renew the home insurance", note: "Policy ends 3 March", due: "3 Mar" },
      { title: "Clear the gutters", note: "Every spring", due: "Apr" },
    ],
    fault: null,
    chat: [],
    comments: [],
    discord: [],
    terminal: [],
    opened: [],
    draft: false,
    working: null,
    typing: false,
  };
  ticks.forEach((tick, index) => {
    if ((steps[index] ?? 0) > beat) {
      return;
    }
    state.log.push({ ...tick.entry, n: state.log.length + 1 });
    tick.apply?.(state);
  });
  return state;
}

export function stepOf(key: string): number | undefined {
  const index = ticks.findIndex((tick) => tick.entry.key === key);
  return index === -1 ? undefined : steps[index];
}

export function entriesOf(beat: number): Set<string> {
  return new Set(
    ticks.flatMap((tick, index) =>
      steps[index] === beat ? [tick.entry.key] : [],
    ),
  );
}
