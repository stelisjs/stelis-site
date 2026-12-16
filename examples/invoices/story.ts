import {
  sent,
  sessionStarted,
  traceAnswer,
  tracerChannel,
  type Sent,
} from "./chat.ts";

export type Viewer = "emma" | "james";
export type Actor =
  | Viewer
  | "payables"
  | "check"
  | "post"
  | "stelis"
  | "tracer";
export type Route = "list" | "invoice" | "chat";
export type StageId = "extract" | "check" | "approve" | "post";
export type StageStatus = "pending" | "running" | "done" | "failed" | "waiting";
export type InvoiceStatus =
  | "reading"
  | "flagged"
  | "ready"
  | "approved"
  | "posted";

export const actors: Record<Actor, { name: string; role: string }> = {
  emma: { name: "Emma Clarke", role: "Clerk" },
  james: { name: "James Wright", role: "Approver" },
  payables: { name: "Payables", role: "Bot" },
  check: { name: "check-invoice", role: "Script" },
  post: { name: "post-invoice", role: "Script" },
  stelis: { name: "Invoice workflow", role: "Workflow" },
  tracer: { name: "Tracer", role: "Bot" },
};

export const botAccess = {
  sends: ["SetInvoiceSupplier", "AddInvoiceLine"],
  asks: ["GetPurchaseOrder", "ListDeliveryNotes"],
  withheld: ["ApproveInvoice", "AmendPurchaseOrder"],
};

export type Entry = {
  n: number;
  key: string;
  kind: "command" | "event";
  name: string;
  actor: Actor;
  detail: string;
  cause?: string;
  refused?: string;
};

export type Line = {
  description: string;
  quantity: number;
  price: number;
  vatRate: number;
  by: Actor;
};

export type Comment = {
  by: Actor;
  text: string;
  asked?: string[];
  attachment?: string;
};

export type LedgerEntry = {
  account: string;
  debit?: number;
  credit?: number;
};

export type Invoice = {
  number: string;
  file: string;
  status: InvoiceStatus;
  supplier: { name: string; vatId: string } | null;
  lines: Line[];
  refused: { line: Line; reason: string } | null;
  check: { difference: number } | null;
  approvedBy: Actor | null;
  ledger: LedgerEntry[];
  payment: string | null;
};

export type State = {
  log: Entry[];
  routes: Record<Viewer, Route>;
  invoice: Invoice | null;
  purchaseOrder: { number: number; pallets: number; total: number };
  stages: Record<StageId, StageStatus>;
  comments: Comment[];
  extracting: string | null;
  answering: string | null;
};

type Tick = {
  beat: number;
  entry?: Omit<Entry, "n">;
  apply?: (state: State) => void;
  chat?: Sent[];
};

export type Driver = { actor: Actor; text: string };

export type Beat = {
  view: "both" | Viewer;
  driver: Driver | null;
  until?: string;
};

const walk: Array<[until: string, view: Beat["view"], actor: Actor, text: string]> = [
  ["receive", "both", "emma", "Emma drops a supplier's PDF on the Invoices page. The page sends one command, ReceiveInvoice."],
  ["received", "both", "emma", "The app accepts the command and stores the event InvoiceReceived."],
  ["started", "emma", "stelis", "That event triggers the invoice workflow. A command starts it, and an event stores its four stages."],
  ["extract", "emma", "stelis", "The workflow's first stage starts the Payables bot in an agent session."],
  ["supplierSet", "emma", "payables", "Payables reads the PDF and sets the supplier, with the command a person's form would send."],
  ["line1Added", "emma", "payables", "Payables adds the first line. AddInvoiceLine is the command behind Emma's Add line button."],
  ["line2Added", "emma", "payables", "It adds the second line the same way."],
  ["line3", "emma", "payables", "Payables sends a third line with 20% VAT on insurance. The app refuses the command, so no event is stored."],
  ["line3Added", "emma", "payables", "Payables reads the refusal and sends the line again as exempt. This time it is accepted."],
  ["extracted", "emma", "payables", "Payables has nothing left to do, so its session ends."],
  ["check", "emma", "stelis", "The end of the session moves the workflow to its next stage: the check script."],
  ["flagged", "emma", "check", "The script compares the net total with purchase order 77. It is £400.00 over, so it flags the invoice and mentions James."],
  ["asked", "james", "james", "James asks Payables, on the invoice, why it is over the order."],
  ["session", "james", "payables", "The mention starts a new session for Payables."],
  ["answered", "james", "payables", "Payables looks up the order and the delivery notes, and answers on the invoice: delivery note 113 added 2 pallets."],
  ["amended", "emma", "emma", "Emma amends purchase order 77 to 22 pallets."],
  ["recheck", "emma", "stelis", "The workflow reacts to PurchaseOrderAmended and runs the check again. Nobody asked it to."],
  ["cleared", "emma", "check", "The totals match now, so the script clears the flag."],
  ["approved", "james", "james", "James approves. Only an approver may send ApproveInvoice, and the bot was never given it."],
  ["post", "james", "stelis", "The approval moves the workflow to its last stage: the post script."],
  ["ledgerPosted", "james", "post", "The script writes three ledger entries."],
  ["scheduled", "james", "post", "Then it schedules the payment for 31 Dec 2026."],
  ["whyAsked", "james", "james", "Weeks later, James has forgotten what happened with this invoice and asks Tracer to explain."],
  ["tracing", "james", "tracer", "The message starts a session for Tracer."],
  ["traceEntry", "james", "tracer", "Tracer reads the stored log of invoice 41 and traces the payment back to the people who caused it."],
  ["tracedSent", "james", "tracer", "Tracer answers with the nine steps that led to the payment."],
];

export const beats: Beat[] = [
  { view: "both", driver: null },
  ...walk.map(([until, view, actor, text]) => ({
    until,
    view,
    driver: { actor, text },
  })),
];

export const approveStep = beats.findIndex((beat) => beat.until === "approved");

const transport: Line = {
  description: "Pallet transport Leeds–Bristol",
  quantity: 22,
  price: 200,
  vatRate: 0.2,
  by: "payables",
};
const handling: Line = {
  description: "Warehouse handling",
  quantity: 20,
  price: 60,
  vatRate: 0.2,
  by: "payables",
};
const insurance: Line = {
  description: "Cargo insurance",
  quantity: 1,
  price: 600,
  vatRate: 0,
  by: "payables",
};

function command(
  beat: number,
  key: string,
  actor: Actor,
  name: string,
  detail: string,
  cause?: string,
  apply?: (state: State) => void,
): Tick {
  return { beat, entry: { key, kind: "command", name, actor, detail, cause }, apply };
}

function event(
  beat: number,
  key: string,
  actor: Actor,
  name: string,
  detail: string,
  cause: string,
  apply?: (state: State) => void,
): Tick {
  return { beat, entry: { key, kind: "event", name, actor, detail, cause }, apply };
}

function invoiceOf(state: State): Invoice {
  if (state.invoice === null) {
    throw new Error("The story touched the invoice before it was received.");
  }
  return state.invoice;
}

const earlier: Tick[] = [
  command(1, "receive", "emma", "ReceiveInvoice", "NH-2291.pdf"),
  event(1, "received", "emma", "InvoiceReceived", "invoice 41 · NH-2291.pdf", "receive", (state) => {
    state.invoice = {
      number: "NH-2291",
      file: "NH-2291.pdf",
      status: "reading",
      supplier: null,
      lines: [],
      refused: null,
      check: null,
      approvedBy: null,
      ledger: [],
      payment: null,
    };
    state.routes.emma = "invoice";
  }),
  command(1, "start", "stelis", "stelis.StartWorkflow", "invoice · key 41", "received"),
  event(1, "started", "stelis", "stelis.WorkflowStarted", "Extract → Check → Approve → Post", "start"),
  command(1, "extract", "stelis", "stelis.RunAgentSession", "stage Extract · bot Payables", "started", (state) => {
    state.stages.extract = "running";
    state.extracting = "Payables is reading NH-2291.pdf";
  }),

  {
    beat: 2,
    apply: (state) => {
      state.routes.james = "invoice";
    },
  },
  command(2, "supplier", "payables", "SetInvoiceSupplier", "Northway Haulage Ltd · GB 482 9175 30 · PO 77", "extract"),
  event(2, "supplierSet", "payables", "InvoiceSupplierSet", "Northway Haulage Ltd", "supplier", (state) => {
    invoiceOf(state).supplier = { name: "Northway Haulage Ltd", vatId: "GB 482 9175 30" };
  }),
  command(2, "line1", "payables", "AddInvoiceLine", "Pallet transport · 22 × 200.00 · VAT 20%", "extract"),
  event(2, "line1Added", "payables", "InvoiceLineAdded", "£4,400.00", "line1", (state) => {
    invoiceOf(state).lines.push(transport);
  }),
  command(2, "line2", "payables", "AddInvoiceLine", "Warehouse handling · 20 × 60.00 · VAT 20%", "extract"),
  event(2, "line2Added", "payables", "InvoiceLineAdded", "£1,200.00", "line2", (state) => {
    invoiceOf(state).lines.push(handling);
  }),
  {
    beat: 2,
    entry: {
      key: "line3",
      kind: "command",
      name: "AddInvoiceLine",
      actor: "payables",
      detail: "Cargo insurance · 1 × 600.00 · VAT 20%",
      cause: "extract",
      refused: "VAT 20% is not valid for insurance, which is exempt",
    },
    apply: (state) => {
      invoiceOf(state).refused = {
        line: { ...insurance, vatRate: 0.2 },
        reason: "VAT 20% is not valid for insurance, which is exempt",
      };
      state.extracting = "Payables is reading the refusal";
    },
  },

  command(3, "line3Again", "payables", "AddInvoiceLine", "Cargo insurance · 1 × 600.00 · VAT exempt", "extract"),
  event(3, "line3Added", "payables", "InvoiceLineAdded", "£600.00", "line3Again", (state) => {
    const invoice = invoiceOf(state);
    invoice.refused = null;
    invoice.lines.push(insurance);
  }),
  event(3, "extracted", "payables", "stelis.RunSucceeded", "stage Extract", "extract", (state) => {
    state.stages.extract = "done";
    state.extracting = null;
  }),
  command(3, "check", "stelis", "stelis.ExecuteCliCommand", "stage Check · node scripts/check-invoice.ts 41", "extracted", (state) => {
    state.stages.check = "running";
  }),
  command(3, "flag", "check", "FlagInvoice", "net £6,200.00 · PO 77 £5,800.00", "check"),
  event(3, "flagged", "check", "InvoiceFlagged", "£400.00 over PO 77", "flag", (state) => {
    const invoice = invoiceOf(state);
    invoice.status = "flagged";
    invoice.check = { difference: 400 };
    state.stages.check = "failed";
    state.comments.push({
      by: "check",
      text: "The net total is £400.00 over PO 77. @james",
    });
  }),

  command(4, "ask", "james", "stelis.PostMessage", "comments of invoice 41"),
  event(4, "asked", "james", "stelis.MessagePosted", "@payables why is this 400 over the PO?", "ask", (state) => {
    state.comments.push({
      by: "james",
      text: "@payables why is this 400 over the PO?",
    });
  }),
  event(4, "session", "payables", "stelis.RunStarted", "bot session · mentioned on invoice 41", "asked", (state) => {
    state.answering = "Payables is reading PO 77";
  }),
  {
    beat: 4,
    apply: (state) => {
      state.answering = "Payables is reading the delivery notes";
    },
  },
  command(4, "answer", "payables", "stelis.PostMessage", "comments of invoice 41", "session"),
  event(4, "answered", "payables", "stelis.MessagePosted", "PO 77 covers 20 pallets. Delivery note 113…", "answer", (state) => {
    state.answering = null;
    state.comments.push({
      by: "payables",
      text: "PO 77 covers 20 pallets. Delivery note 113 from 2 December added 2 pallets at £200.00 each, which is the £400.00. The order was never amended.",
      asked: ["GetPurchaseOrder", "ListDeliveryNotes"],
    });
  }),

  command(5, "amend", "emma", "AmendPurchaseOrder", "PO 77 · 22 pallets · delivery-note-113.pdf"),
  event(5, "amended", "emma", "PurchaseOrderAmended", "PO 77 · £6,200.00", "amend", (state) => {
    state.purchaseOrder = { number: 77, pallets: 22, total: 6200 };
    state.comments.push({
      by: "emma",
      text: "Amended PO 77 to 22 pallets, delivery note attached.",
      attachment: "delivery-note-113.pdf",
    });
  }),
  command(5, "recheck", "stelis", "stelis.ExecuteCliCommand", "stage Check · node scripts/check-invoice.ts 41", "amended", (state) => {
    state.stages.check = "running";
  }),
  command(5, "clear", "check", "ClearInvoiceFlag", "net £6,200.00 · PO 77 £6,200.00", "recheck"),
  event(5, "cleared", "check", "InvoiceCheckPassed", "matches PO 77", "clear", (state) => {
    const invoice = invoiceOf(state);
    invoice.status = "ready";
    invoice.check = { difference: 0 };
    state.stages.check = "done";
    state.stages.approve = "waiting";
    state.comments.push({ by: "check", text: "The net total matches PO 77." });
  }),

  command(6, "approve", "james", "ApproveInvoice", "invoice 41"),
  event(6, "approved", "james", "InvoiceApproved", "by James Wright", "approve", (state) => {
    const invoice = invoiceOf(state);
    invoice.status = "approved";
    invoice.approvedBy = "james";
    state.stages.approve = "done";
  }),
  command(6, "post", "stelis", "stelis.ExecuteCliCommand", "stage Post · node scripts/post-invoice.ts 41", "approved", (state) => {
    state.stages.post = "running";
  }),
  command(6, "ledger", "post", "PostLedgerEntries", "5100 Dr 6,200.00 · 2201 Dr 1,120.00 · 2100 Cr 7,320.00", "post"),
  event(6, "ledgerPosted", "post", "LedgerEntriesPosted", "3 entries", "ledger", (state) => {
    invoiceOf(state).ledger = [
      { account: "5100 Haulage costs", debit: 6200 },
      { account: "2201 VAT input", debit: 1120 },
      { account: "2100 Trade creditors · Northway Haulage", credit: 7320 },
    ];
  }),
  event(6, "scheduled", "post", "PaymentScheduled", "£7,320.00 · 31 Dec 2026", "ledgerPosted", (state) => {
    const invoice = invoiceOf(state);
    invoice.status = "posted";
    invoice.payment = "31 Dec 2026";
    state.stages.post = "done";
  }),
];

export type TraceStep = {
  actor: Actor;
  text: string;
  command: string;
  events: string[];
  refused?: string;
  then?: string;
};

export const trace: { title: string; steps: TraceStep[]; verdict: string } = {
  title: "Why NH-2291 was paid",
  steps: [
    {
      actor: "emma",
      text: "Emma dropped NH-2291.pdf on the Invoices page.",
      command: "receive",
      events: ["received"],
      then: "InvoiceReceived started the invoice workflow, which started Payables.",
    },
    {
      actor: "payables",
      text: "Payables read the PDF and filled in the supplier and three lines.",
      command: "supplier",
      events: ["supplierSet", "line1Added", "line2Added", "line3Added"],
      refused: "line3",
      then: "Its session ended, so the workflow ran the check script.",
    },
    {
      actor: "check",
      text: "The check found the net total £400.00 over PO 77 and flagged the invoice.",
      command: "flag",
      events: ["flagged"],
      then: "The flag mentioned you on the invoice.",
    },
    {
      actor: "james",
      text: "You asked Payables why it was over.",
      command: "ask",
      events: ["asked"],
      then: "The mention started a bot session.",
    },
    {
      actor: "payables",
      text: "Payables answered: delivery note 113 added 2 pallets that PO 77 never got.",
      command: "answer",
      events: ["answered"],
      then: "Emma read the answer on the invoice.",
    },
    {
      actor: "emma",
      text: "Emma amended PO 77 to 22 pallets.",
      command: "amend",
      events: ["amended"],
      then: "PurchaseOrderAmended made the workflow run the check again. Nobody restarted it.",
    },
    {
      actor: "check",
      text: "The check passed: the net total matches PO 77.",
      command: "clear",
      events: ["cleared"],
      then: "The invoice was ready for an approver.",
    },
    {
      actor: "james",
      text: "You approved it.",
      command: "approve",
      events: ["approved"],
      then: "InvoiceApproved started the Post stage.",
    },
    {
      actor: "post",
      text: "The post script wrote 3 ledger entries and scheduled £7,320.00 for 31 Dec 2026.",
      command: "ledger",
      events: ["ledgerPosted", "scheduled"],
    },
  ],
  verdict:
    "It was paid because the order was amended to match the invoice, and then you approved it.",
};

const scheduledAt =
  earlier.filter((tick) => tick.entry).findIndex(
    (tick) => tick.entry?.key === "scheduled",
  ) + 1;

function toolStarted(callId: string, summary: string): Sent {
  return sent(
    "stelis.ChannelToolStarted",
    {
      channelId: tracerChannel,
      bot: "tracer",
      callId,
      tool: summary.split(":")[0] ?? summary,
      summary,
    },
    "tracing",
  );
}

function toolFinished(callId: string): Sent {
  return sent(
    "stelis.ChannelToolFinished",
    { channelId: tracerChannel, bot: "tracer", callId, durationMs: 900 },
    "tracing",
  );
}

const question = "Why was NH-2291 paid? It was flagged.";

const scripted: Tick[] = [
  ...earlier,
  command(7, "why", "james", "stelis.SendChannelMessage", question, undefined, (state) => {
    state.routes.james = "chat";
  }),
  {
    ...event(7, "whyAsked", "james", "stelis.ChannelMessageReceived", "direct message with Tracer", "why"),
    chat: [
      sent("stelis.ChannelMessageReceived", {
        channelId: tracerChannel,
        messageId: "why",
        content: question,
        mentions: [],
      }),
    ],
  },
  {
    ...event(7, "tracing", "tracer", "stelis.RunStarted", "bot session · Tracer", "whyAsked"),
    chat: [sessionStarted("tracing")],
  },
  {
    ...event(7, "readLog", "tracer", "stelis.ChannelToolStarted", "ReadLog: stream invoice-41", "tracing"),
    chat: [toolStarted("readLog", "ReadLog: stream invoice-41")],
  },
  {
    ...event(7, "traceEntry", "tracer", "stelis.ChannelToolStarted", `TraceEntry: ${scheduledAt}, back to a person`, "tracing"),
    chat: [
      toolFinished("readLog"),
      toolStarted("traceEntry", `TraceEntry: ${scheduledAt}, back to a person`),
    ],
  },
  {
    ...command(7, "traced", "tracer", "stelis.SendBotReply", `a trace of ${trace.steps.length} steps`, "tracing"),
  },
  {
    ...event(7, "tracedSent", "tracer", "stelis.ChannelMessageSent", "direct message with James Wright", "traced"),
    chat: [
      toolFinished("traceEntry"),
      sent(
        "stelis.ChannelMessageSent",
        {
          channelId: tracerChannel,
          authorId: "tracer",
          messageId: "trace-verdict",
          content: trace.verdict,
          mentions: [],
        },
        "tracing",
      ),
      sent(
        "stelis.ChannelMessageSent",
        {
          channelId: tracerChannel,
          authorId: "tracer",
          messageId: traceAnswer,
          content: trace.title,
          mentions: [],
          done: true,
        },
        "tracing",
      ),
      sent("stelis.RunSucceeded", { runId: "tracing", data: {} }),
    ],
  },
];


let step = 1;
const ticks = scripted.map((tick) => {
  const beat = step;
  if (tick.entry?.key === beats[step]?.until) {
    step += 1;
  }
  return { ...tick, beat };
});

if (step !== beats.length) {
  throw new Error(`The walk stopped at "${beats[step]?.until}".`);
}

export const tickCount = ticks.length;

export function chatBetween(from: number, to: number): Sent[] {
  return ticks.slice(from, to).flatMap((tick) => tick.chat ?? []);
}

export function beatEnd(beat: number): number {
  return ticks.filter((tick) => tick.beat <= beat).length;
}

export function beatAt(cursor: number): number {
  let beat = 0;
  while (beat < beats.length - 1 && beatEnd(beat + 1) <= cursor) {
    beat += 1;
  }
  return beat;
}

export function fold(cursor: number): State {
  const state: State = {
    log: [],
    routes: { emma: "list", james: "list" },
    invoice: null,
    purchaseOrder: { number: 77, pallets: 20, total: 5800 },
    stages: {
      extract: "pending",
      check: "pending",
      approve: "pending",
      post: "pending",
    },
    comments: [],
    extracting: null,
    answering: null,
  };
  for (const tick of ticks.slice(0, cursor)) {
    if (tick.entry) {
      state.log.push({ ...tick.entry, n: state.log.length + 1 });
    }
    tick.apply?.(state);
  }
  return state;
}

export function stepOf(key: string): number | undefined {
  return ticks.find((tick) => tick.entry?.key === key)?.beat;
}

export function entriesOf(beat: number): Set<string> {
  return new Set(
    ticks.flatMap((tick) =>
      tick.beat === beat && tick.entry ? [tick.entry.key] : [],
    ),
  );
}

export function netOf(invoice: Invoice): number {
  return invoice.lines.reduce(
    (sum, line) => sum + line.quantity * line.price,
    0,
  );
}

export function vatOf(invoice: Invoice): number {
  return invoice.lines.reduce(
    (sum, line) => sum + line.quantity * line.price * line.vatRate,
    0,
  );
}

export function vatLabel(line: Line): string {
  return line.vatRate === 0 ? "Exempt" : `${line.vatRate * 100}%`;
}

const pounds = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});

export function money(value: number): string {
  return pounds.format(value);
}
