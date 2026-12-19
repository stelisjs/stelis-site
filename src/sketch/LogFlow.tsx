import { Arrow, arrowAt, Box, Page, Robot, Row, Text, type Entry, type Tone } from "./shapes.tsx";
import { Walk } from "./Walk.tsx";

const steps = [
  <>The log is empty. Click the drawing to follow one order.</>,
  <>
    Someone clicks Place order. The page sends the command{" "}
    <code>PlaceOrder</code>, and the log saves it.
  </>,
  <>A handler picks up the command. It checks that the order is allowed.</>,
  <>
    The order is fine. The handler adds the event <code>OrderPlaced</code>,
    and the log marks the command as handled.
  </>,
  <>
    The projection <code>orders</code> reads the event and updates its data.
    The page shows the new order.
  </>,
  <>
    A process manager sees <code>OrderPlaced</code>. It sends a new command,{" "}
    <code>stelis.RunAgentSession</code>, to start an agent.
  </>,
  <>
    A handler starts a Claude session. The agent reads the order and writes
    the invoice.
  </>,
  <>
    The agent sends the command <code>SendInvoice</code>, the same way a page
    would.
  </>,
  <>
    A handler checks the agent's command like any other. It is fine, so the
    handler adds the event <code>InvoiceSent</code>.
  </>,
  <>
    The agent is done, and the log marks its command as handled. The page
    shows the order as invoiced.
  </>,
  <>
    Every entry points to the entry that caused it. It is possible to follow
    the links back from <code>InvoiceSent</code> to <code>PlaceOrder</code>.
  </>,
];

const CAUSES = steps.length - 1;

const entries: Entry[] = [
  { kind: "command", name: "PlaceOrder", at: 1 },
  { kind: "event", name: "OrderPlaced", at: 3 },
  { kind: "event", name: "stelis.CommandHandled", at: 3 },
  { kind: "command", name: "stelis.RunAgentSession", at: 5 },
  { kind: "command", name: "SendInvoice", at: 7 },
  { kind: "event", name: "InvoiceSent", at: 8 },
  { kind: "event", name: "stelis.CommandHandled", at: 8 },
  { kind: "event", name: "stelis.CommandHandled", at: 9 },
];

// Each entry with the entry that caused it, by position in the log.
const causes: Array<[entry: number, cause: number]> = [
  [1, 0],
  [2, 0],
  [3, 1],
  [4, 3],
  [5, 4],
  [6, 4],
  [7, 3],
];

// What the agent is doing at each step from the one that starts its session.
const SESSION = 6;
const work = ["writes the invoice", "calls SendInvoice", "reads the result"];

const ROW = { x: 366, w: 228, h: 40, top: 84, pitch: 52 };
const middle = (index: number) => ROW.top + index * ROW.pitch + ROW.h / 2;

function Reaction({
  y,
  h = 76,
  kind,
  name,
  tone,
  live,
}: {
  y: number;
  h?: number;
  kind: string;
  name: string;
  tone: Tone;
  live: boolean;
}) {
  return (
    <g>
      <Box x={700} y={y} w={220} h={h} tone={tone} fill="hachure" live={live} />
      <Text x={718} y={y + 28} size={15} tone="muted">
        {kind}
      </Text>
      <Text x={718} y={y + 55} size={21}>
        {name}
      </Text>
    </g>
  );
}

export function LogFlow() {
  return (
    <Walk
      label="A command reaches its handler, the handler appends an event, a projection folds it, and a process manager starts an agent session that sends the next command"
      width={960}
      height={540}
      steps={steps}
    >
      {(step) => {
        // The last step shows only the causes, so the other arrows go.
        const flow = (...at: number[]) => (step === CAUSES ? null : arrowAt(step, ...at));
        const order = step >= 9 ? "invoiced" : step >= 4 ? "placed" : null;
        const doing = work[step - SESSION];

        return (
          <>
            <Page x={40} y={44} w={230} h={170} live={step === 1 || step === 4 || step === 9}>
              <Box x={60} y={92} w={132} h={38} radius={8} tone="yellow" fill="solid" live={step === 1} />
              <Text x={126} y={117} size={17} anchor="middle">
                Place order
              </Text>
              {order === null ? (
                <Text x={60} y={176} tone="muted">
                  no orders yet
                </Text>
              ) : (
                <g key={order} className="sk-pop">
                  <Text x={60} y={176}>
                    order #1
                  </Text>
                  <Text x={250} y={176} anchor="end" tone="green">
                    {order}
                  </Text>
                </g>
              )}
            </Page>

            <Box x={40} y={330} w={230} h={130} tone="green" fill="hachure" live={step === 4 || step === 9} />
            <Text x={58} y={360} size={15} tone="muted">
              projection
            </Text>
            <Text x={58} y={388} size={21}>
              orders
            </Text>
            <Text key={order} x={58} y={430}>
              {order === null ? "{ }" : `{ #1: ${order} }`}
            </Text>

            <Box x={350} y={30} w={260} h={480} live={step === CAUSES} />
            <Text x={480} y={64} size={22} anchor="middle">
              the log
            </Text>
            {entries.map((entry, index) => (
              <Row
                key={index}
                entry={entry}
                x={ROW.x}
                y={ROW.top + index * ROW.pitch}
                w={ROW.w}
                h={ROW.h}
                step={step}
              />
            ))}

            <Reaction y={62} kind="handler" name="placeOrder" tone="blue" live={step === 2 || step === 3} />
            <Reaction y={166} kind="process manager" name="invoicing" tone="violet" live={step === 5} />
            <Reaction
              y={270}
              h={106}
              kind="handler"
              name="runAgentSession"
              tone="orange"
              live={step === 6 || step === 7}
            />
            <Robot x={718} y={338} />
            <Text key={doing} x={756} y={360} size={16} tone={doing === undefined ? "muted" : "ink"}>
              {doing ?? (step < SESSION ? "no session yet" : "session ended")}
            </Text>
            <Reaction y={404} kind="handler" name="sendInvoice" tone="blue" live={step === 8} />

            <Arrow from={[274, middle(0)]} to={[346, middle(0)]} state={flow(1)} />
            <Arrow from={[346, middle(1) + 6]} to={[274, 352]} bend={-10} state={flow(4)} />
            <Arrow from={[346, middle(5) + 6]} to={[274, 410]} bend={-6} state={flow(9)} />
            <Arrow from={[155, 326]} to={[155, 220]} state={flow(4, 9)} />
            {step >= 4 && step !== CAUSES && (
              <Text x={168} y={280} size={15} tone="muted">
                state
              </Text>
            )}

            <Arrow from={[614, middle(0) - 6]} to={[696, 88]} bend={6} state={flow(2)} />
            <Arrow from={[696, 120]} to={[614, middle(1) - 6]} bend={6} state={flow(3)} />
            <Arrow from={[614, middle(1) + 8]} to={[696, 192]} bend={-6} state={flow(5)} />
            <Arrow from={[696, 226]} to={[614, middle(3) - 8]} bend={-6} state={flow(5)} />
            <Arrow from={[614, middle(3) + 8]} to={[696, 296]} bend={-6} state={flow(6)} />
            <Arrow from={[696, 340]} to={[614, middle(4) - 6]} bend={-6} state={flow(7)} />
            <Arrow from={[614, middle(4) + 10]} to={[696, 420]} bend={-8} state={flow(8)} />
            <Arrow from={[696, 448]} to={[614, middle(5) + 6]} bend={-6} state={flow(8)} />

            {step === CAUSES &&
              causes.map(([entry, cause]) => (
                <Arrow
                  key={entry}
                  from={[344, middle(entry) - 6]}
                  to={[342, middle(cause) + 4 + (entry - cause - 1) * 4]}
                  bend={4 + (entry - cause) * 9}
                  state="live"
                />
              ))}
            {step === CAUSES && (
              <g className="sk-pop">
                <Text x={308} y={284} size={24} anchor="end" live>
                  caused by
                </Text>
              </g>
            )}
          </>
        );
      }}
    </Walk>
  );
}
