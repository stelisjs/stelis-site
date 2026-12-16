export type Place = "online" | "mac" | "phone";
export type Actor = "tom" | "steward" | "mac" | "schedule";
export type Route = "day" | "health" | "finance";
export type Person = "tom" | "claire" | "lily" | "max";
export type SourceId =
  | "calendars"
  | "mail"
  | "watch"
  | "weather"
  | "gp"
  | "physio"
  | "report"
  | "renewal";

export const MODEL = "gpt-oss:20b";

export const actors: Record<Actor, { name: string; role: string }> = {
  tom: { name: "Tom Hayes", role: "Signs in to his dashboard" },
  steward: { name: "Steward", role: "Bot" },
  mac: { name: "Tom's Mac", role: "Machine" },
  schedule: { name: "Morning schedule", role: "Process manager" },
};

export const family: Record<Person, { name: string; dot: string }> = {
  tom: { name: "Tom", dot: "bg-amber-500" },
  claire: { name: "Claire", dot: "bg-rose-500" },
  lily: { name: "Lily", dot: "bg-violet-500" },
  max: { name: "Max", dot: "bg-emerald-500" },
};

export const places: Record<Place, { name: string; note: string; at: string }> =
  {
    online: {
      name: "Online",
      note: "Tom's dashboard, behind his sign-in",
      at: "online",
    },
    mac: {
      name: "Tom's Mac",
      note: "At home. His records are here, and so is the model that reads them",
      at: "on Tom's Mac",
    },
    phone: {
      name: "Tom's phone",
      note: "His chat with Steward",
      at: "on his phone",
    },
  };

export const sources: Record<SourceId, string> = {
  calendars: "4 calendars",
  mail: "Mail",
  watch: "Apple Watch",
  weather: "Forecast",
  gp: "gp-letter-2026-10.pdf",
  physio: "physio-discharge-2026-10.pdf",
  report: "report-2026-11.pdf",
  renewal: "car-insurance-renewal.pdf",
};

export type Connection = {
  kind: "calendar" | "mail" | "watch" | "folder" | "weather";
  name: string;
  note?: string;
  source?: SourceId;
  files?: Array<{ name: string; source?: SourceId }>;
};

export const connected: Connection[] = [
  { kind: "calendar", name: "Calendar", source: "calendars" },
  { kind: "mail", name: "Mail", note: "tom@hayes.example", source: "mail" },
  { kind: "watch", name: "Apple Watch", note: "synced 06:12", source: "watch" },
  { kind: "weather", name: "Weather", note: "forecast for Bristol", source: "weather" },
  {
    kind: "folder",
    name: "medical",
    files: [
      { name: "blood-test-2026-09.pdf" },
      { name: sources.gp, source: "gp" },
      { name: sources.physio, source: "physio" },
    ],
  },
  {
    kind: "folder",
    name: "finance",
    files: [
      { name: sources.renewal, source: "renewal" },
      { name: "mortgage-statement-2026.pdf" },
      { name: sources.report, source: "report" },
    ],
  },
];

export type Entry = {
  n: number;
  key: string;
  kind: "command" | "event";
  name: string;
  actor: Actor;
  detail: string;
  session?: boolean;
};

export type PlanRow = {
  time: string;
  who: Person[];
  title: string;
  note: string;
};

export type Reminder = {
  title: string;
  note: string;
  due: string;
  by?: Actor;
};

export type Suggestion = {
  icon: "sleep" | "pressure" | "run";
  title: string;
  why: string;
  from: SourceId[];
};

export type Note = {
  title: string;
  text: string;
  amount: string;
  from: SourceId[];
};

export type Message = {
  by: Actor;
  time: string;
  text: string;
  read?: SourceId[];
};

export type Line = {
  tag: "claim" | "session" | "tool" | "command" | "ended";
  name?: string;
  text: string;
};

export type State = {
  log: Entry[];
  route: Route;
  fresh: string[];
  plan: PlanRow[];
  reminders: Reminder[];
  health: Suggestion[];
  finance: Note[];
  chat: Message[];
  terminal: Line[];
  opened: SourceId[];
  booked: boolean;
  working: boolean;
};

export const month = { name: "November", in: "£5,240", out: "£4,640", saved: "£600" };

export type Driver = { actor: Actor; text: string };

export type Beat = {
  place: Place | null;
  driver: Driver | null;
  until?: string;
};

const walk: Array<[until: string, place: Place, actor: Actor, text: string]> = [
  ["prepare", "online", "schedule", "It is 06:30 and Tom is asleep. A schedule of the dashboard app sends PrepareDay, as it does every morning. The app is online and so is its log: the command is stored there."],
  ["claimed1", "mac", "mac", "The online app has no model, and none of Tom's records. His Mac at home is connected to it as a machine, so it claims the command and handles it."],
  ["session1", "mac", "steward", "The command starts a session for Steward on the Mac. The model behind it is an open-weight one that runs on the same Mac, so nothing it reads is sent to a model provider."],
  ["calendars1", "mac", "steward", "Steward reads today in four calendars: Tom's, Claire's and both children's. All of them are in the Calendar app of this Mac."],
  ["mail1", "mac", "steward", "It fetches the forecast and reads the unread mail. Rain from 15:00, and the football club wrote last night: Max's training moves indoors."],
  ["planned", "mac", "steward", "Steward sends PlanDay, a command of the dashboard app. Only this event goes online: the day as planned, and none of the calendars or the mail behind it."],
  ["reminded1", "mac", "steward", "The school's email asks for a signed form by Friday. That becomes a reminder."],
  ["gp", "mac", "steward", "Health next. Steward reads the last two weeks from Tom's Apple Watch, and the letter his GP sent in October."],
  ["suggested2", "mac", "steward", "Two suggestions come out of it: an early night, because he has slept under six hours all week, and the blood pressure readings his GP asked for."],
  ["noted1", "mac", "steward", "Then money. A renewal letter in his finance folder: the car insurance goes up by £96 on 2 January. Steward notes it under Financials."],
  ["ended1", "phone", "steward", "Steward leaves Tom a short message, and its session ends. Nobody asked for any of this. When Tom wakes up, his day is on the dashboard and the message is on his phone."],
  ["ask2", "phone", "tom", "On the train, Tom opens the chat on his phone and asks Steward something that no single app of his can answer: Saturday or Sunday for the long run?"],
  ["session2", "mac", "steward", "His Mac claims the message, and the message starts a session for Steward."],
  ["weather2", "mac", "steward", "The weekend in four calendars: on Saturday Lily has a swimming gala at 09:00 and Claire works. The forecast: rain all Saturday morning, a dry Sunday."],
  ["physio", "mac", "steward", "Tom's watch and his physiotherapist's letter: his resting heart rate is up this week, and the knee allows 10% more distance each week."],
  ["booked", "mac", "steward", "Steward puts the run in Tom's calendar: Sunday at 07:30. Only an agent on his Mac can do that, and Claire sees it in hers."],
  ["suggested3", "mac", "steward", "The distance limit goes to the dashboard, under Health."],
  ["ended2", "phone", "steward", "Steward answers in the chat and names what it read. Its session ends."],
  ["ask3", "phone", "tom", "That evening Claire brings up a ski week at half-term. Tom picks up his phone and asks Steward whether they can afford it."],
  ["session3", "mac", "steward", "His Mac claims the message, and a session starts."],
  ["mail3", "mac", "steward", "Steward finds the quote in Tom's mail: £3,200 for the four of them, 13 to 20 February, £640 now and the rest by 30 January."],
  ["report", "mac", "steward", "The November report in his finance folder: £2,150 in the holiday pot, and about £600 put away each month since June."],
  ["calendars3", "mac", "steward", "Then the dates, in all four calendars. School is off that week, but Claire is on call on Saturday the 13th, the day they would leave."],
  ["reminded3", "mac", "steward", "What Tom has to do next becomes a reminder in My day."],
  ["noted2", "mac", "steward", "The sum goes on the dashboard under Financials."],
  ["ended3", "phone", "steward", "Steward answers: yes, and leave a day later. Its session ends. The quote, the report and the calendars are still only on the Mac."],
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

function claimed(key: string, name: string): Tick {
  return event(key, "mac", "stelis.CommandClaimed", `${name} · by Tom's Mac`, (state) => {
    state.terminal.push({ tag: "claim", text: name });
  });
}

function sessionStarted(key: string, reason: string): Tick {
  return inSession(
    event(key, "steward", "stelis.RunStarted", `bot session · Steward · ${MODEL}`, (state) => {
      state.working = true;
      state.opened = [];
      state.terminal.push({ tag: "session", text: reason });
    }),
  );
}

function tool(
  key: string,
  name: string,
  text: string,
  source?: SourceId,
  route?: Route,
): Tick {
  return inSession(
    event(key, "steward", "stelis.ChannelToolStarted", `${name}: ${text}`, (state) => {
      state.terminal.push({ tag: "tool", name, text });
      if (source !== undefined) {
        state.opened.push(source);
      }
      if (route !== undefined) {
        state.route = route;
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

function sends(key: string, name: string, detail: string): Tick {
  return command(key, "steward", name, detail, (state) => {
    state.terminal.push({ tag: "command", name, text: detail });
  });
}

function ended(key: string, seconds: number): Tick {
  return inSession(
    event(key, "steward", "stelis.RunSucceeded", "bot session · Steward", (state) => {
      state.working = false;
      state.opened = [];
      state.terminal.push({ tag: "ended", text: `session ended after ${seconds} s` });
    }),
  );
}

function asks(key: string, time: string, text: string): Tick[] {
  return [
    command(key, "tom", "stelis.SendChannelMessage", "direct message with Steward", (state) => {
      state.chat.push({ by: "tom", time, text });
    }),
    claimed(`${key}Claimed`, "stelis.SendChannelMessage"),
    event(`${key}Received`, "tom", "stelis.ChannelMessageReceived", "direct message with Steward"),
  ];
}

function answers(
  key: string,
  message: Omit<Message, "by">,
  route?: Route,
): Tick[] {
  return [
    sends(`${key}Reply`, "stelis.SendBotReply", "direct message with Tom"),
    event(`${key}Sent`, "steward", "stelis.ChannelMessageSent", "direct message with Tom", (state) => {
      state.chat.push({ by: "steward", ...message });
      if (route !== undefined) {
        state.route = route;
      }
    }),
  ];
}

function suggests(key: string, suggestion: Suggestion): Tick[] {
  return [
    sends(`${key}Command`, "SuggestHealth", suggestion.title),
    event(key, "steward", "HealthSuggested", suggestion.title, (state) => {
      state.route = "health";
      state.health.push(suggestion);
    }),
  ];
}

function notes(key: string, note: Note): Tick[] {
  return [
    sends(`${key}Command`, "NoteFinance", `${note.title} · ${note.amount}`),
    event(key, "steward", "FinanceNoted", `${note.title} · ${note.amount}`, (state) => {
      state.route = "finance";
      state.finance.push(note);
    }),
  ];
}

function reminds(key: string, reminder: Omit<Reminder, "by">): Tick[] {
  return [
    sends(`${key}Command`, "AddReminder", `${reminder.title} · ${reminder.due}`),
    event(key, "steward", "ReminderAdded", `${reminder.title} · ${reminder.due}`, (state) => {
      state.route = "day";
      state.reminders.unshift({ ...reminder, by: "steward" });
    }),
  ];
}

const today: PlanRow[] = [
  { time: "08:15", who: ["tom", "lily", "max"], title: "School run", note: "Claire is on the early shift" },
  { time: "12:30", who: ["tom"], title: "Run, 5 km", note: "Dry until 15:00, then rain" },
  { time: "16:00", who: ["max"], title: "Football, in the school hall", note: "Moved indoors: the club's email" },
  { time: "17:30", who: ["lily", "claire"], title: "Dentist", note: "Claire takes her" },
  { time: "19:00", who: ["tom", "claire"], title: "Parents' evening", note: "Both of you, at the school" },
];

const ticks: Tick[] = [
  command("prepare", "schedule", "PrepareDay", "Thursday 17 December · every day at 06:30"),
  claimed("claimed1", "PrepareDay"),
  sessionStarted("session1", "the 06:30 schedule"),
  tool("calendars1", "Bash", "icalBuddy · today in 4 calendars", "calendars"),
  tool("weather1", "WebFetch", "forecast for Bristol · today", "weather"),
  tool("mail1", "Bash", "osascript · Mail, unread since yesterday", "mail"),
  sends("plan", "PlanDay", "Thursday 17 December · 5 entries"),
  event("planned", "steward", "DayPlanned", "Thursday 17 December · 5 entries", (state) => {
    state.route = "day";
    state.plan = today;
  }),
  ...reminds("reminded1", {
    title: "Sign Max's trip form",
    note: "From the school's email",
    due: "Fri",
  }),
  tool("watch1", "Read", "health/apple-watch-2026-12.json", "watch", "health"),
  tool("gp", "Read", `medical/${sources.gp}`, "gp"),
  ...suggests("suggested1", {
    icon: "sleep",
    title: "In bed by 22:30 tonight",
    why: "5 h 50 a night this week. Resting heart rate 58, usually 52.",
    from: ["watch"],
  }),
  ...suggests("suggested2", {
    icon: "pressure",
    title: "Blood pressure before coffee",
    why: "Dr Patel asked for a week of home readings before 8 January.",
    from: ["gp"],
  }),
  tool("renewal", "Read", `finance/${sources.renewal}`, "renewal", "finance"),
  ...notes("noted1", {
    title: "Car insurance renews 2 January",
    text: "£96 more than last year. Worth one comparison before it renews.",
    amount: "£684",
    from: ["renewal"],
  }),
  ...answers("morning", {
    time: "06:31",
    text: "Good morning, Tom. Your day is planned. Run at lunch: it is dry until 15:00. Max's football is indoors. There is one form to sign for school, and take your blood pressure before coffee.",
    read: ["calendars", "weather", "mail", "watch", "gp", "renewal"],
  }, "day"),
  ended("ended1", 94),

  ...asks("ask2", "08:12", "Long run this weekend: Saturday or Sunday?"),
  sessionStarted("session2", "a message from Tom"),
  tool("calendars2", "Bash", "icalBuddy · Saturday and Sunday in 4 calendars", "calendars"),
  tool("weather2", "WebFetch", "forecast for Bristol · weekend", "weather"),
  tool("watch2", "Read", "health/apple-watch-2026-12.json", "watch", "health"),
  tool("physio", "Read", `medical/${sources.physio}`, "physio"),
  also(tool("booked", "Bash", "osascript · new event in Calendar", "calendars"), (state) => {
    state.booked = true;
  }),
  ...suggests("suggested3", {
    icon: "run",
    title: "Sunday's long run: 15 km at most",
    why: "The physio allows 10% more each week. Your last long run was 14 km.",
    from: ["physio", "watch"],
  }),
  ...answers("weekend", {
    time: "08:13",
    text: "Sunday, 07:30. On Saturday you drive Lily to the gala for 09:00 while Claire works, and it rains until noon. Sunday is dry, and free until lunch. Keep it to 15 km: the physio's letter allows 10% more each week and your last long run was 14 km. Your resting heart rate is 58 against a usual 52, so sleep first. It is in your calendar.",
    read: ["calendars", "weather", "watch", "physio"],
  }),
  ended("ended2", 41),

  ...asks("ask3", "20:47", "Claire wants the ski week at half-term. Can we afford it?"),
  sessionStarted("session3", "a message from Tom"),
  tool("mail3", "Bash", 'osascript · Mail, search "Snowline"', "mail"),
  tool("report", "Read", `finance/${sources.report}`, "report", "finance"),
  tool("calendars3", "Bash", "icalBuddy · 13 to 20 February in 4 calendars", "calendars"),
  ...reminds("reminded3", {
    title: "Ask Snowline for Sunday dates",
    note: "£640 deposit with the booking",
    due: "23 Dec",
  }),
  ...notes("noted2", {
    title: "Ski week at half-term",
    text: "Holiday pot £2,150, plus £600 a month: covered by 30 January, with £150 to spare.",
    amount: "£3,200",
    from: ["mail", "report", "calendars"],
  }),
  ...answers("ski", {
    time: "20:48",
    text: "Yes, with about £150 to spare. Snowline's quote is £3,200 for the four of you: £640 by 23 December, the rest by 30 January. The holiday pot has £2,150 and you add about £600 a month, so two more pays cover it. One problem: Claire is on call on Saturday 13 February, the day you would leave. Ask for Sunday to Sunday.",
    read: ["mail", "report", "calendars"],
  }),
  ended("ended3", 52),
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

function titlesOf(state: State): string[] {
  return [
    ...state.plan.map((row) => row.time),
    ...state.reminders.map((reminder) => reminder.title),
    ...state.health.map((suggestion) => suggestion.title),
    ...state.finance.map((note) => note.title),
  ];
}

export function fold(beat: number): State {
  const state: State = {
    log: [],
    route: "day",
    fresh: [],
    plan: [],
    reminders: [
      { title: "Order a present for Claire's mum", note: "Her birthday is on the 28th", due: "Sat" },
    ],
    health: [],
    finance: [],
    chat: [],
    terminal: [],
    opened: [],
    booked: false,
    working: false,
  };
  let before: Set<string> | null = null;
  for (const [index, tick] of ticks.entries()) {
    const step = steps[index] ?? 0;
    if (step > beat) {
      break;
    }
    if (step === beat) {
      before ??= new Set(titlesOf(state));
    }
    state.log.push({ ...tick.entry, n: state.log.length + 1 });
    tick.apply?.(state);
  }
  const known = before;
  if (known !== null) {
    state.fresh = titlesOf(state).filter((title) => !known.has(title));
  }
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
