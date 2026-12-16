export type Example = {
  slug: string;
  title: string;
  text: string;
};

export const examples: Example[] = [
  {
    slug: "release-channel",
    title: "Grokbot alternative",
    text: "Bots in three repositories share one chat channel. Ask one for the release notes, and the others write the upgrade guide and the launch page from its file.",
  },
  {
    slug: "invoices",
    title: "Invoice approval",
    text: "An agent fills in a supplier's invoice with the same commands as the clerk's buttons, so the handler rejects its VAT mistake as it would reject hers. Only the approver can approve it.",
  },
  {
    slug: "personal-dashboard",
    title: "Private dashboard",
    text: "A dashboard online plans Tom's day and watches his health and his money. His calendars, mail, records and the model stay on his Mac, and only what the bot concluded reaches the log.",
  },
  {
    slug: "house-file",
    title: "House file",
    text: "A household tracks what is due and what broke in an app online. The manuals, invoices and warranties stay on one laptop, where the app's bot reads them to answer questions.",
  },
  {
    slug: "sourdough",
    title: "Sourdough monitor",
    text: "An old phone photographs a jar of starter every hour. An agent measures the rise, and the starter tells you on Discord when it is cold, ready or hungry.",
  },
];
