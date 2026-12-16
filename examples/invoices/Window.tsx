import {
  BookOpen,
  BotMessageSquare,
  Building2,
  FileUp,
  Receipt,
  ShoppingCart,
} from "lucide-react";
import { cn } from "./lib/utils.ts";
import { InvoicePage, StatusBadge } from "./InvoicePage.tsx";
import { Avatar } from "./People.tsx";
import { ChatPage } from "./ChatPage.tsx";
import {
  actors,
  money,
  netOf,
  vatOf,
  type InvoiceStatus,
  type Route,
  type State,
  type Viewer,
} from "./story.ts";

const pages: Array<{
  name: string;
  icon: typeof Receipt;
  route?: "invoices" | "chat";
}> = [
  { name: "Invoices", icon: Receipt, route: "invoices" },
  { name: "Purchase orders", icon: ShoppingCart },
  { name: "Suppliers", icon: Building2 },
  { name: "Ledger", icon: BookOpen },
  { name: "Bots", icon: BotMessageSquare, route: "chat" },
];

const earlier: Array<{
  number: string;
  supplier: string;
  total: number;
  status: InvoiceStatus;
}> = [
  { number: "CP-1177", supplier: "Calder Paper Ltd", total: 318.4, status: "approved" },
  { number: "SS-0931", supplier: "Sheffield Steelworks Ltd", total: 12450, status: "posted" },
  { number: "NH-2254", supplier: "Northway Haulage Ltd", total: 6840, status: "posted" },
];

function InvoiceList({
  state,
  viewer,
  onOpen,
  onDrop,
}: {
  state: State;
  viewer: Viewer;
  onOpen: () => void;
  onDrop: () => void;
}) {
  const invoice = state.invoice;
  return (
    <div className="space-y-3 p-4">
      <h1 className="text-base font-semibold">Invoices</h1>
      {viewer === "emma" && (
        <button
          type="button"
          onClick={onDrop}
          disabled={invoice !== null}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-ring bg-card/60 py-5 text-xs text-muted-foreground enabled:hover:bg-card disabled:opacity-50"
        >
          <FileUp className="size-4" /> Drop a supplier invoice
        </button>
      )}
      <div className="overflow-hidden rounded-lg border bg-card">
        <table className="w-full text-xs">
          <thead className="text-left text-muted-foreground">
            <tr>
              <th className="py-2 pr-2 pl-3 font-medium">Invoice</th>
              <th className="px-2 font-medium">Supplier</th>
              <th className="px-2 text-right font-medium">Total</th>
              <th className="py-2 pr-3 pl-2 text-right font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {invoice && (
              <tr
                onClick={onOpen}
                className="arrive cursor-pointer border-t hover:bg-muted/50"
              >
                <td className="py-2 pr-2 pl-3 font-medium">{invoice.number}</td>
                <td
                  className={cn("px-2", invoice.supplier === null && "shimmer")}
                >
                  {invoice.supplier?.name ?? `Reading ${invoice.file}`}
                </td>
                <td className="px-2 text-right tabular-nums">
                  {invoice.lines.length > 0
                    ? money(netOf(invoice) + vatOf(invoice))
                    : ""}
                </td>
                <td className="py-1.5 pr-3 pl-2 text-right">
                  <StatusBadge status={invoice.status} />
                </td>
              </tr>
            )}
            {earlier.map((row) => (
              <tr key={row.number} className="border-t text-muted-foreground">
                <td className="py-2 pr-2 pl-3 font-medium">{row.number}</td>
                <td className="px-2">{row.supplier}</td>
                <td className="px-2 text-right tabular-nums">
                  {money(row.total)}
                </td>
                <td className="py-1.5 pr-3 pl-2 text-right">
                  <StatusBadge status={row.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function Window({
  state,
  viewer,
  route,
  onRoute,
  onDrop,
  onApprove,
  cursor,
}: {
  state: State;
  viewer: Viewer;
  route: Route;
  onRoute: (route: Route) => void;
  onDrop: () => void;
  onApprove: () => void;
  cursor: number;
}) {
  const person = actors[viewer];
  const invoice = route === "invoice" ? state.invoice : null;
  const shown = route === "chat" ? "chat" : "invoices";
  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-black/10 bg-background shadow-xl">
      <div className="flex items-center gap-3 border-b bg-card px-3 py-2">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-neutral-300" />
          <span className="size-2.5 rounded-full bg-neutral-300" />
          <span className="size-2.5 rounded-full bg-neutral-300" />
        </span>
        <span className="min-w-0 flex-1 truncate rounded-md bg-muted px-2 py-0.5 text-center font-mono text-[0.6875rem] text-muted-foreground">
          books.example/
          {route === "chat" ? "bots" : `invoices${invoice ? "/41" : ""}`}
        </span>
        <span className="flex items-center gap-1.5 text-xs">
          <Avatar actor={viewer} className="size-5" />
          <span className="font-medium">{person.name}</span>
          <span className="text-muted-foreground">{person.role}</span>
        </span>
      </div>
      <div className="flex min-h-0 flex-1">
        <nav className="flex w-11 shrink-0 flex-col items-center gap-1 border-r bg-card py-3">
          {pages.map((page) => (
            <button
              key={page.name}
              type="button"
              title={page.name}
              aria-label={page.name}
              disabled={page.route === undefined}
              onClick={() =>
                onRoute(
                  page.route === "chat"
                    ? "chat"
                    : state.invoice
                      ? "invoice"
                      : "list",
                )
              }
              className={cn(
                "flex size-7 items-center justify-center rounded-md text-muted-foreground",
                page.route !== undefined && "hover:bg-muted/60",
                page.route === shown && "bg-muted text-foreground",
              )}
            >
              <page.icon className="size-4" />
            </button>
          ))}
        </nav>
        <main
          className={cn(
            "@container min-w-0 flex-1",
            route !== "chat" && "overflow-y-auto",
          )}
        >
          {route === "chat" ? (
            <ChatPage
              viewer={viewer}
              cursor={cursor}
              log={state.log}
            />
          ) : invoice ? (
            <InvoicePage
              state={state}
              invoice={invoice}
              viewer={viewer}
              onBack={() => onRoute("list")}
              onApprove={onApprove}
            />
          ) : (
            <InvoiceList
              state={state}
              viewer={viewer}
              onOpen={() => onRoute("invoice")}
              onDrop={onDrop}
            />
          )}
        </main>
      </div>
    </div>
  );
}
