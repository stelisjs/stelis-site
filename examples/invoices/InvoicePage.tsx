import {
  ArrowLeft,
  Ban,
  Bot,
  Check,
  CircleAlert,
  LoaderCircle,
  Lock,
  Paperclip,
  Plus,
  Send,
  Terminal,
  UserRound,
} from "lucide-react";
import { Badge } from "./components/ui/badge.tsx";
import { Button } from "./components/ui/button.tsx";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "./components/ui/tooltip.tsx";
import { cn } from "./lib/utils.ts";
import { Avatar, Presence } from "./People.tsx";
import {
  actors,
  money,
  netOf,
  vatLabel,
  vatOf,
  type Comment,
  type Invoice,
  type InvoiceStatus,
  type Line,
  type StageId,
  type StageStatus,
  type State,
  type Viewer,
} from "./story.ts";

const statusLooks: Record<InvoiceStatus, { label: string; className: string }> =
  {
    reading: { label: "Reading", className: "bg-progress/15 text-progress" },
    flagged: {
      label: "Flagged",
      className: "bg-destructive/10 text-destructive",
    },
    ready: {
      label: "Ready to approve",
      className: "bg-attention/10 text-attention",
    },
    approved: { label: "Approved", className: "bg-done/15 text-done" },
    posted: { label: "Posted", className: "bg-done text-white" },
  };

export function StatusBadge({ status }: { status: InvoiceStatus }) {
  const look = statusLooks[status];
  return <Badge className={look.className}>{look.label}</Badge>;
}

const stageList: Array<{
  id: StageId;
  name: string;
  by: string;
  icon: typeof Bot;
}> = [
  { id: "extract", name: "Extract", by: "Payables", icon: Bot },
  { id: "check", name: "Check", by: "script", icon: Terminal },
  { id: "approve", name: "Approve", by: "approver", icon: UserRound },
  { id: "post", name: "Post", by: "script", icon: Terminal },
];

const stageLooks: Record<StageStatus, string> = {
  pending: "border-border text-muted-foreground",
  running: "border-progress/50 bg-progress/10 text-foreground",
  done: "border-done/40 bg-done/10 text-foreground",
  failed: "border-destructive/40 bg-destructive/10 text-destructive",
  waiting: "border-attention/50 bg-attention/10 text-foreground",
};

function StageMark({ status }: { status: StageStatus }) {
  if (status === "running") {
    return <LoaderCircle className="size-3 animate-spin text-progress" />;
  }
  if (status === "done") {
    return <Check className="size-3 text-done" />;
  }
  if (status === "failed") {
    return <CircleAlert className="size-3" />;
  }
  if (status === "waiting") {
    return <span className="size-1.5 animate-blink rounded-full bg-attention" />;
  }
  return null;
}

function Stages({ stages }: { stages: State["stages"] }) {
  return (
    <ol className="flex items-center gap-1.5">
      {stageList.map((stage, index) => (
        <li key={stage.id} className="flex min-w-0 items-center gap-1.5">
          {index > 0 && <span className="h-px w-2 shrink-0 bg-border @xl:w-4" />}
          <span
            className={cn(
              "flex min-w-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs transition-colors",
              stageLooks[stages[stage.id]],
            )}
          >
            <stage.icon className="size-3 shrink-0 opacity-60" />
            <span className="truncate font-medium">{stage.name}</span>
            <span className="hidden text-muted-foreground @2xl:inline">
              {stage.by}
            </span>
            <StageMark status={stages[stage.id]} />
          </span>
        </li>
      ))}
    </ol>
  );
}

function LineRow({ line, refused }: { line: Line; refused?: string }) {
  return (
    <>
      <tr
        className={cn(
          "border-t",
          refused === undefined
            ? "arrive"
            : "bg-destructive/5 text-destructive line-through decoration-destructive/40",
        )}
      >
        <td className="py-1.5 pr-2 pl-3">{line.description}</td>
        <td className="px-2 text-right tabular-nums">{line.quantity}</td>
        <td className="hidden px-2 text-right tabular-nums @md:table-cell">
          {money(line.price)}
        </td>
        <td className="px-2 text-right whitespace-nowrap">{vatLabel(line)}</td>
        <td className="px-2 text-right font-medium tabular-nums">
          {money(line.quantity * line.price)}
        </td>
        <td className="py-1 pr-3 pl-1">
          <Avatar actor={line.by} className="size-5 no-underline" />
        </td>
      </tr>
      {refused !== undefined && (
        <tr className="bg-destructive/5 text-destructive">
          <td colSpan={6} className="pr-3 pb-2 pl-3">
            <span className="flex items-start gap-1.5">
              <Ban className="mt-0.5 size-3 shrink-0" />
              <span>
                <span className="font-mono">AddInvoiceLine</span> refused:{" "}
                {refused}
              </span>
            </span>
          </td>
        </tr>
      )}
    </>
  );
}

function Totals({ state, invoice }: { state: State; invoice: Invoice }) {
  const order = state.purchaseOrder;
  const difference = invoice.check?.difference;
  return (
    <dl className="grid grid-cols-[auto_auto] justify-end gap-x-4 gap-y-0.5 text-right text-xs tabular-nums">
      <dt className="text-muted-foreground">Net</dt>
      <dd>{money(netOf(invoice))}</dd>
      <dt className="text-muted-foreground">VAT</dt>
      <dd>{money(vatOf(invoice))}</dd>
      <dt className="text-muted-foreground">Total</dt>
      <dd className="font-semibold">
        {money(netOf(invoice) + vatOf(invoice))}
      </dd>
      <dt className="mt-1.5 text-muted-foreground">
        PO {order.number} · {order.pallets} pallets, net
      </dt>
      <dd className="mt-1.5">{money(order.total)}</dd>
      {difference !== undefined && difference !== 0 && (
        <>
          <dt className="text-destructive">Over the order</dt>
          <dd className="font-semibold text-destructive">
            +{money(difference)}
          </dd>
        </>
      )}
      {difference === 0 && (
        <dd className="col-span-2 flex items-center justify-end gap-1 text-done">
          <Check className="size-3" /> matches the order
        </dd>
      )}
    </dl>
  );
}

function Lines({
  state,
  invoice,
  viewer,
}: {
  state: State;
  invoice: Invoice;
  viewer: Viewer;
}) {
  return (
    <section className="overflow-hidden rounded-lg border bg-card">
      <table className="w-full text-xs">
        <thead className="text-left text-muted-foreground">
          <tr>
            <th className="py-2 pr-2 pl-3 font-medium">Line</th>
            <th className="px-2 text-right font-medium">Qty</th>
            <th className="hidden px-2 text-right font-medium @md:table-cell">
              Price
            </th>
            <th className="px-2 text-right font-medium">VAT</th>
            <th className="px-2 text-right font-medium">Amount</th>
            <th className="w-9" />
          </tr>
        </thead>
        <tbody>
          {invoice.lines.map((line) => (
            <LineRow key={line.description} line={line} />
          ))}
          {invoice.refused && (
            <LineRow
              line={invoice.refused.line}
              refused={invoice.refused.reason}
            />
          )}
          {state.extracting !== null && (
            <tr className="border-t">
              <td colSpan={6} className="px-3 py-2">
                <span className="flex items-center gap-2">
                  <Avatar actor="payables" className="size-5" />
                  <span className="shimmer">{state.extracting}</span>
                  <Button variant="link" size="xs" className="ml-auto px-0">
                    Open session
                  </Button>
                </span>
              </td>
            </tr>
          )}
        </tbody>
      </table>
      <div className="flex items-end justify-between gap-3 border-t bg-muted/40 px-3 py-2">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="outline"
                size="sm"
                disabled={viewer !== "emma" || invoice.status === "posted"}
              />
            }
          >
            <Plus /> Add line
          </TooltipTrigger>
          <TooltipContent>
            Sends <span className="font-mono">AddInvoiceLine</span>
          </TooltipContent>
        </Tooltip>
        <Totals state={state} invoice={invoice} />
      </div>
    </section>
  );
}

function Ledger({ invoice }: { invoice: Invoice }) {
  return (
    <section className="arrive overflow-hidden rounded-lg border bg-card">
      <h2 className="flex items-center justify-between px-3 py-2 text-xs font-medium">
        Ledger
        <span className="font-normal text-muted-foreground">
          payment on {invoice.payment}
        </span>
      </h2>
      <table className="w-full text-xs">
        <tbody>
          {invoice.ledger.map((entry) => (
            <tr key={entry.account} className="border-t">
              <td className="py-1.5 pr-2 pl-3">{entry.account}</td>
              <td className="px-2 text-right tabular-nums">
                {entry.debit === undefined ? "" : `Dr ${money(entry.debit)}`}
              </td>
              <td className="py-1.5 pr-3 pl-2 text-right tabular-nums">
                {entry.credit === undefined ? "" : `Cr ${money(entry.credit)}`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function CommentText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(@\w+)/).map((part, index) =>
        part.startsWith("@") ? (
          <span
            key={index}
            className="rounded bg-selected/20 px-1 font-medium text-foreground"
          >
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}

function CommentRow({ comment }: { comment: Comment }) {
  const actor = actors[comment.by];
  if (actor.role === "Script") {
    return (
      <li className="arrive flex items-center gap-2 rounded-md px-1 py-0.5 text-xs text-muted-foreground">
        <Terminal className="size-3 shrink-0" />
        <span>
          <span className="font-mono">{actor.name}</span>:{" "}
          <CommentText text={comment.text} />
        </span>
      </li>
    );
  }
  return (
    <li className="arrive flex gap-2 rounded-md px-1 py-0.5">
      <Avatar actor={comment.by} className="mt-0.5" />
      <div className="min-w-0 space-y-1 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="font-medium">{actor.name}</span>
          <span className="text-muted-foreground">{actor.role}</span>
        </div>
        <p className="leading-relaxed">
          <CommentText text={comment.text} />
        </p>
        {comment.asked && (
          <p className="font-mono text-[0.6875rem] text-muted-foreground">
            asked {comment.asked.join(" · ")}
          </p>
        )}
        {comment.attachment !== undefined && (
          <span className="inline-flex items-center gap-1 rounded-md border bg-muted/50 px-1.5 py-0.5">
            <Paperclip className="size-3" /> {comment.attachment}
          </span>
        )}
      </div>
    </li>
  );
}

function Comments({ state }: { state: State }) {
  return (
    <section className="flex flex-col rounded-lg border bg-card">
      <h2 className="flex items-center justify-between border-b px-3 py-2 text-xs font-medium">
        Comments
        <span className="font-normal text-muted-foreground">
          on this invoice
        </span>
      </h2>
      <ul className="flex-1 space-y-2.5 p-2">
        {state.comments.length === 0 && state.answering === null && (
          <li className="px-1 py-3 text-center text-xs text-muted-foreground">
            Nobody has commented.
          </li>
        )}
        {state.comments.map((comment, index) => (
          <CommentRow key={index} comment={comment} />
        ))}
        {state.answering !== null && (
          <li className="flex items-center gap-2 px-1 text-xs">
            <Avatar actor="payables" />
            <span className="shimmer">{state.answering}</span>
          </li>
        )}
      </ul>
      <div className="flex items-center gap-1.5 border-t p-2">
        <span className="flex h-7 flex-1 items-center rounded-md border px-2 text-xs text-muted-foreground">
          Comment, or @payables to ask
        </span>
        <Button variant="ghost" size="icon" aria-label="Send">
          <Send />
        </Button>
      </div>
    </section>
  );
}

function Approve({
  viewer,
  invoice,
  onApprove,
}: {
  viewer: Viewer;
  invoice: Invoice;
  onApprove: () => void;
}) {
  if (invoice.approvedBy !== null) {
    return (
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Check className="size-3.5 text-done" />
        Approved by {actors[invoice.approvedBy].name}
      </span>
    );
  }
  if (viewer === "james") {
    return (
      <Button disabled={invoice.status !== "ready"} onClick={onApprove}>
        <Check /> Approve
      </Button>
    );
  }
  return (
    <Tooltip>
      <TooltipTrigger render={<span className="inline-flex" tabIndex={0} />}>
        <Button variant="outline" disabled>
          <Lock /> Approve
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">
        The Clerk role may not send{" "}
        <span className="font-mono">ApproveInvoice</span>
      </TooltipContent>
    </Tooltip>
  );
}

export function InvoicePage({
  state,
  invoice,
  viewer,
  onBack,
  onApprove,
}: {
  state: State;
  invoice: Invoice;
  viewer: Viewer;
  onBack: () => void;
  onApprove: () => void;
}) {
  return (
    <div className="space-y-3 p-4">
      <header className="space-y-3">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={onBack} className="-ml-2">
            <ArrowLeft /> Invoices
          </Button>
          <span className="ml-auto" />
          <Presence viewer={viewer} />
          <Approve viewer={viewer} invoice={invoice} onApprove={onApprove} />
        </div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h1 className="text-base font-semibold">{invoice.number}</h1>
          <StatusBadge status={invoice.status} />
          <span
            className={cn(
              "basis-full text-xs text-muted-foreground",
              invoice.supplier === null && "shimmer",
            )}
          >
            {invoice.supplier === null
              ? `Reading ${invoice.file}`
              : `${invoice.supplier.name} · ${invoice.supplier.vatId} · PO ${state.purchaseOrder.number} · ${invoice.file}`}
          </span>
        </div>
        <Stages stages={state.stages} />
      </header>
      <div className="grid items-start gap-3 @3xl:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="space-y-3">
          <Lines state={state} invoice={invoice} viewer={viewer} />
          {invoice.ledger.length > 0 && <Ledger invoice={invoice} />}
        </div>
        <Comments state={state} />
      </div>
    </div>
  );
}
