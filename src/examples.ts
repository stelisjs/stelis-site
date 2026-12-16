export type Example = {
  slug: string;
  title: string;
  text: string;
  // A real app of this kind. Its screenshot stands in for the preview of the
  // walkthrough, and the example links to its repository.
  app?: { name: string; url: string; preview: string; width: number; height: number };
};

export const examples: Example[] = [
  {
    slug: "release-channel",
    title: "Grokbot alternative",
    text: "Botdesk is an open-source alternative to Grok Bot, built on Stelis. Every bot is a Claude Code session on your own machine, and bots can work in apps as well as in chat.",
    app: {
      name: "Botdesk",
      url: "https://github.com/stelisjs/botdesk",
      preview: "previews/botdesk.png",
      width: 1600,
      height: 1058,
    },
  },
  {
    slug: "invoices",
    title: "Invoicing app",
    text: "A collaborative invoicing app where bots work alongside people and explain what happened and why by checking the log.",
  },
  {
    slug: "personal-dashboard",
    title: "Private dashboard",
    text: "A personal dashboard where a bot reads your calendars, mail and records on your own computer, and only its conclusions go online.",
  },
  {
    slug: "sourdough",
    title: "Sourdough monitor",
    text: "An old phone photographs a jar of starter every hour. An agent measures the rise, and the starter tells you on Discord when it is cold, ready or hungry.",
  },
];
