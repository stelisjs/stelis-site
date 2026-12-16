export type Place = "camera" | "server" | "phone";
export type Actor = "hannah" | "camera" | "watch" | "bubbles" | "discord";
export type MoodId = "resting" | "chilly" | "ready" | "hungry" | "full";
export type SceneId = "fed" | "chilly" | "ready" | "hungry" | "refed";

export const actors: Record<Actor, { name: string; role: string }> = {
  hannah: { name: "Hannah Reed", role: "Bakes at the weekend" },
  camera: { name: "The old phone", role: "Camera" },
  watch: { name: "Starter watch", role: "Process manager" },
  bubbles: { name: "Bubbles", role: "Bot" },
  discord: { name: "Discord plugin", role: "Plugin" },
};

export const places: Record<Place, { name: string; note: string; at: string }> =
  {
    camera: {
      name: "An old phone",
      note: "In the kitchen, plugged in",
      at: "in the kitchen",
    },
    server: {
      name: "Server",
      note: "Where the agent's sessions run",
      at: "on the server",
    },
    phone: {
      name: "Hannah's phone",
      note: "Discord",
      at: "on her phone",
    },
  };

export const moods: Record<MoodId, { label: string; tint: string }> = {
  resting: { label: "Digesting breakfast", tint: "#949ba4" },
  chilly: { label: "Chilly", tint: "#5aa9e6" },
  ready: { label: "Ready to bake", tint: "#f0a23b" },
  hungry: { label: "Hungry", tint: "#e05d5d" },
  full: { label: "Fed and happy", tint: "#58b368" },
};

export type Scene = {
  rise: number;
  temp: number;
  light: "morning" | "day" | "evening";
  top: "flat" | "dome" | "sunk";
  peak?: number;
};

export const scenes: Record<SceneId, Scene> = {
  fed: { rise: 0, temp: 19, light: "morning", top: "flat" },
  chilly: { rise: 10, temp: 19, light: "morning", top: "flat" },
  ready: { rise: 115, temp: 25, light: "day", top: "dome" },
  hungry: { rise: 60, temp: 23, light: "evening", top: "sunk", peak: 125 },
  refed: { rise: 0, temp: 22, light: "evening", top: "flat" },
};

export type Entry = {
  n: number;
  key: string;
  kind: "command" | "event" | "quiet";
  name: string;
  actor: Actor;
  detail: string;
  session?: boolean;
  first?: number;
};

export type Reading = { at: string; rise: number; temp: number };

export type Report = {
  mood: MoodId;
  stats: Array<[label: string, value: string]>;
  scene?: SceneId;
  readings?: Reading[];
};

export type Message = {
  by: "hannah" | "bubbles";
  time: string;
  text: string;
  report?: Report;
};

export type Turn =
  | { kind: "prompt"; text: string }
  | { kind: "say"; text: string }
  | { kind: "tool"; name: string; input: string; result?: string };

export type Session = { id: number; turns: Turn[]; ended?: number };

export type State = {
  log: Entry[];
  clock: string;
  scene: SceneId;
  sent: string | null;
  readings: Reading[];
  mood: MoodId;
  discord: Message[];
  session: Session | null;
  typing: boolean;
};

export type Driver = { actor: Actor; text: string };

export type Beat = {
  place: Place | null;
  driver: Driver | null;
  until?: string;
};

const walk: Array<[until: string, place: Place, actor: Actor, text: string]> = [
  ["photo1", "camera", "camera", "It is 09:00. The old phone has one page of the app open in its browser. Every hour the page takes a picture and sends it with PostPhoto. That is all this phone does."],
  ["run1", "server", "watch", "The app and its log are on a server. A process manager there reacts to every PhotoPosted with RunAgentSession, and a Claude session starts on the server."],
  ["record1", "server", "bubbles", "Claude opens the picture. The starter stands a little over the rubber band that marks where it was fed, and the thermometer beside the jar reads 19 °C. It reports both with RecordReading, a command of the app."],
  ["reading1", "server", "bubbles", "The app stores the reading as an event. A picture has become two numbers: 10% risen, at 19 °C."],
  ["sent1", "phone", "bubbles", "An hour after breakfast that is slow, and Hannah should know. The session writes to her on Discord, as the starter itself."],
  ["ended1", "server", "bubbles", "The session ends. Nothing runs on the server until the next picture arrives."],
  ["photo2", "camera", "camera", "Hannah moved the jar, the thermometer and the old phone next to the radiator. Four pictures came in since. Each was read and recorded, and none was worth a message. This is the one at 14:00."],
  ["run2", "server", "watch", "The same reaction starts a session for this picture."],
  ["reading2", "server", "bubbles", "Claude reads 25 °C, and a starter at more than double the rubber band. It asks the app for the earlier readings: the rise is slowing down, so the peak is near."],
  ["sent2", "phone", "bubbles", "That is worth a message. Bubbles tells Hannah it is ready to bake with."],
  ["ended2", "server", "bubbles", "The session ends."],
  ["photo3", "camera", "camera", "Hannah did not bake. Four more quiet pictures, and this is 19:00: the starter has sunk and left streaks on the glass."],
  ["run3", "server", "watch", "A session starts for the picture."],
  ["reading3", "server", "bubbles", "Claude sees the streaks well above the surface: it peaked and fell. 60% over the rubber band now, at 23 °C."],
  ["sent3", "phone", "bubbles", "Bubbles is hungry, and says so."],
  ["ended3", "server", "bubbles", "The session ends."],
  ["received", "phone", "hannah", "Hannah feeds the starter and answers on Discord. The Discord plugin on the server hears her message and stores it as an event."],
  ["run4", "server", "bubbles", "A message to Bubbles starts a session too, with the same agent behind it."],
  ["fed", "server", "bubbles", "Claude turns her sentence into FeedStarter: 50 g of flour, 50 g of water. The app starts a new rise, and the next picture is measured from here."],
  ["sent4", "phone", "bubbles", "Bubbles thanks her."],
  ["ended4", "server", "bubbles", "The session ends. In an hour the old phone takes the next picture."],
];

export const beats: Beat[] = [
  { place: null, driver: null },
  ...walk.map(([until, place, actor, text]) => ({
    until,
    place,
    driver: { actor, text },
  })),
];

type Tick = {
  entry: Omit<Entry, "n" | "first">;
  span?: number;
  apply?: (state: State) => void;
};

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

const ENTRIES_OF_A_QUIET_PICTURE = 7;

function quiet(key: string, readings: Reading[]): Tick {
  return {
    entry: {
      key,
      kind: "quiet",
      name: `${readings.at(0)?.at} to ${readings.at(-1)?.at}`,
      actor: "bubbles",
      detail: `${readings.length} pictures read and recorded, no message`,
    },
    span: readings.length * ENTRIES_OF_A_QUIET_PICTURE,
    apply: (state) => {
      state.readings.push(...readings);
    },
  };
}

function fileOf(at: string): string {
  return `photos/${at.replace(":", "-")}.jpg`;
}

function say(state: State, text: string) {
  state.session?.turns.push({ kind: "say", text });
}

function use(state: State, name: string, input: string, result?: string) {
  state.session?.turns.push({ kind: "tool", name, input, result });
}

function answer(state: State, result: string) {
  const last = state.session?.turns.at(-1);
  if (last?.kind === "tool") {
    last.result = result;
  }
}

function posted(n: number, at: string, scene: SceneId): Tick[] {
  return [
    command(`post${n}`, "camera", "PostPhoto", `${at} · from the old phone`, (state) => {
      state.clock = at;
      state.scene = scene;
    }),
    event(`photo${n}`, "camera", "PhotoPosted", fileOf(at), (state) => {
      state.sent = at;
    }),
  ];
}

function started(n: number, at: string): Tick[] {
  return [
    command(`start${n}`, "watch", "stelis.RunAgentSession", `claude · ${fileOf(at)}`),
    inSession(
      event(`run${n}`, "bubbles", "stelis.RunStarted", "agent session · Bubbles", (state) => {
        state.session = {
          id: n,
          turns: [
            {
              kind: "prompt",
              text: `${fileOf(at)} arrived from the old phone. Measure the rise over the rubber band, read the thermometer, record both. Write to Hannah only if she needs to know.`,
            },
          ],
        };
      }),
    ),
  ];
}

function recorded(
  n: number,
  reading: Reading,
  seen: string,
  earlier?: number,
): Tick[] {
  const detail = `risen ${reading.rise}% · ${reading.temp} °C`;
  return [
    command(`record${n}`, "bubbles", "RecordReading", detail, (state) => {
      use(state, "Read", fileOf(reading.at), "Read image (1.9 MB)");
      if (earlier !== undefined) {
        use(state, "ListReadings", 'since: "last feed"', `${earlier} readings`);
      }
      say(state, seen);
      use(state, "RecordReading", `rise: ${reading.rise}, temp: ${reading.temp}`);
    }),
    event(`reading${n}`, "bubbles", "ReadingRecorded", detail, (state) => {
      answer(state, "ReadingRecorded");
      state.readings.push(reading);
    }),
  ];
}

function wrote(n: number, why: string, message: Message): Tick[] {
  return [
    command(`send${n}`, "bubbles", "discord.SendMessage", "to Hannah", (state) => {
      say(state, why);
      use(state, "discord.SendMessage", 'to: "Hannah"');
    }),
    event(`sent${n}`, "bubbles", "discord.MessageSent", "to Hannah", (state) => {
      const report = message.report;
      answer(state, "MessageSent");
      state.typing = false;
      state.mood = report?.mood ?? state.mood;
      state.discord.push(
        report?.scene === undefined
          ? message
          : { ...message, report: { ...report, readings: [...state.readings] } },
      );
    }),
  ];
}

function ended(n: number, seconds: number, kind = "agent"): Tick {
  return inSession(
    event(`ended${n}`, "bubbles", "stelis.RunSucceeded", `${kind} session · Bubbles`, (state) => {
      if (state.session) {
        state.session.ended = seconds;
      }
    }),
  );
}

const fedMessage = "Sorry, Bubbles! Fed you: 50 g flour, 50 g water.";

const ticks: Tick[] = [
  ...posted(1, "09:00", "chilly"),
  ...started(1, "09:00"),
  ...recorded(
    1,
    { at: "09:00", rise: 10, temp: 19 },
    "The starter stands about a tenth over the rubber band. The thermometer beside the jar reads 19 °C.",
  ),
  ...wrote(1, "An hour after feeding, 10% at 19 °C is slow. Hannah can fix that, so she should know.", {
    by: "bubbles",
    time: "09:01",
    text: "Brr. Thanks for breakfast, but it is 19 °C on this shelf and I have hardly moved. Like this I won't be ready before tonight. Somewhere warmer?",
    report: {
      mood: "chilly",
      scene: "chilly",
      stats: [["Risen", "10%"], ["Shelf", "19 °C"]],
    },
  }),
  ended(1, 19),

  quiet("quiet1", [
    { at: "10:00", rise: 25, temp: 24 },
    { at: "11:00", rise: 45, temp: 25 },
    { at: "12:00", rise: 70, temp: 25 },
    { at: "13:00", rise: 95, temp: 25 },
  ]),
  ...posted(2, "14:00", "ready"),
  ...started(2, "14:00"),
  ...recorded(
    2,
    { at: "14:00", rise: 115, temp: 25 },
    "25 °C, and the starter stands at 115% over the rubber band, with a domed top. It gained 25% the hour before and 20% in this one: the rise is slowing, so the peak is near.",
    5,
  ),
  ...wrote(2, "More than doubled and about to peak. If Hannah wants to bake today, this is the moment.", {
    by: "bubbles",
    time: "14:01",
    text: "Look at me! I have more than doubled since breakfast, and it is a lovely 25 °C here. I peak within the hour. If you are baking today, come and get me.",
    report: {
      mood: "ready",
      scene: "ready",
      stats: [["Risen", "115%"], ["Shelf", "25 °C"]],
    },
  }),
  ended(2, 24),

  quiet("quiet2", [
    { at: "15:00", rise: 125, temp: 25 },
    { at: "16:00", rise: 120, temp: 24 },
    { at: "17:00", rise: 100, temp: 24 },
    { at: "18:00", rise: 80, temp: 23 },
  ]),
  ...posted(3, "19:00", "hungry"),
  ...started(3, "19:00"),
  ...recorded(
    3,
    { at: "19:00", rise: 60, temp: 23 },
    "The surface is sunken, 60% over the rubber band, and there are streaks on the glass well above it. 23 °C. The readings agree: it peaked at 125% at 15:00 and has fallen for four hours.",
    10,
  ),
  ...wrote(3, "It has used up its food. It needs feeding tonight.", {
    by: "bubbles",
    time: "19:01",
    text: "I'm hungry. I peaked at three, nobody came, and I have been sinking ever since. I am starting to smell of vinegar. Feed me?",
    report: {
      mood: "hungry",
      scene: "hungry",
      stats: [["Risen", "60%"], ["Peak", "125% at 15:00"]],
    },
  }),
  ended(3, 22),

  command("import", "discord", "discord.ImportMessage", "from Hannah", (state) => {
    state.clock = "19:20";
    state.scene = "refed";
    state.discord.push({ by: "hannah", time: "19:20", text: fedMessage });
  }),
  event("received", "discord", "discord.MessageReceived", "direct message with Bubbles"),
  inSession(
    event("run4", "bubbles", "stelis.RunStarted", "bot session · Bubbles", (state) => {
      state.typing = true;
      state.session = {
        id: 4,
        turns: [{ kind: "prompt", text: `Hannah, on Discord: ${fedMessage}` }],
      };
    }),
  ),
  command("feed", "bubbles", "FeedStarter", "50 g flour · 50 g water", (state) => {
    use(state, "FeedStarter", "flour: 50, water: 50");
  }),
  event("fed", "bubbles", "StarterFed", "50 g flour · 50 g water · at 19:20", (state) => {
    answer(state, "StarterFed");
  }),
  ...wrote(4, "Fed. The next picture is measured from the rubber band again.", {
    by: "bubbles",
    time: "19:21",
    text: "Dinner! Thank you, all is forgiven. See you at breakfast.",
    report: {
      mood: "full",
      stats: [["Flour", "50 g"], ["Water", "50 g"]],
    },
  }),
  ended(4, 11, "bot"),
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
    clock: "08:00",
    scene: "fed",
    sent: null,
    readings: [],
    mood: "resting",
    discord: [],
    session: null,
    typing: false,
  };
  let stored = 0;
  ticks.forEach((tick, index) => {
    if ((steps[index] ?? 0) > beat) {
      return;
    }
    const first = stored + 1;
    stored += tick.span ?? 1;
    state.log.push({ ...tick.entry, n: stored, first });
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

export function hourOf(at: string): number {
  const [hours = "0", minutes = "0"] = at.split(":");
  return Number(hours) + Number(minutes) / 60;
}
