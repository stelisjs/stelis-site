import type { ReactNode } from "react";
import { Arrow, arrowAt, Box, Check, Cloud, Line, Page, Robot, Row, Text, type Entry } from "./shapes.tsx";
import { Walk } from "./Walk.tsx";

const steps = [
  <>
    The Stelis server keeps the log and serves the pages. By default it runs
    the handlers too.
  </>,
  <>
    Other machines can run handlers as well. <code>vm</code> runs the group{" "}
    <code>cloud</code>, and <code>laptop</code> runs the group{" "}
    <code>macos</code>.
  </>,
  <>
    A page sends the command <code>FixBug</code>. Its handler is in the group{" "}
    <code>cloud</code>, so the server saves it and waits.
  </>,
  <>
    <code>vm</code> claims the command, and the log saves the claim. Only one
    machine can claim a command.
  </>,
  <>
    An agent on <code>vm</code> fixes the bug. The handler adds the event{" "}
    <code>BugFixed</code> to the log on the server.
  </>,
  <>
    A process manager sends the next command, <code>BuildApp</code>. Its
    handler is in the group <code>macos</code>, so <code>laptop</code> claims
    it.
  </>,
  <>
    An agent on <code>laptop</code> builds the app with Xcode, which only your
    Mac has. The log gets the event <code>AppBuilt</code>.
  </>,
];

const entries: Entry[] = [
  { kind: "command", name: "FixBug", at: 2 },
  { kind: "event", name: "stelis.CommandClaimed", at: 3, note: "vm" },
  { kind: "event", name: "BugFixed", at: 4 },
  { kind: "command", name: "BuildApp", at: 5 },
  { kind: "event", name: "stelis.CommandClaimed", at: 5, note: "laptop" },
  { kind: "event", name: "AppBuilt", at: 6 },
];

const ROW = { x: 322, w: 316, h: 38, top: 92, pitch: 46 };

// What each machine and the page show at each step.
const vm = ["", "waiting", "waiting", "claims it", "fixes the bug", "waiting", "waiting"];
const laptop = ["", "waiting", "waiting", "waiting", "waiting", "claims it", "builds the app"];
const status = [null, null, "sent", "fixing on vm", "fixed", "building on laptop", "built"];

const MACHINE = 835;

// Where a machine is, and its agent with what the agent is doing.
function Agent({
  x,
  y,
  place,
  doing,
  live,
}: {
  x: number;
  y: number;
  place: string;
  doing: string;
  live: boolean;
}) {
  return (
    <>
      <Text x={MACHINE} y={y} size={15} anchor="middle" tone="muted">
        {place}
      </Text>
      <Robot x={x} y={y + 10} />
      <Text key={doing} x={x + 36} y={y + 33} size={16} tone={live ? "ink" : "muted"} live={live}>
        {doing}
      </Text>
    </>
  );
}

function Name({ y, name, children }: { y: number; name: string; children: ReactNode }) {
  return (
    <>
      <Text x={MACHINE} y={y} size={19} anchor="middle">
        {name}
      </Text>
      <Text x={MACHINE} y={y + 21} size={15} anchor="middle" tone="muted">
        {children}
      </Text>
    </>
  );
}

export function Machines() {
  return (
    <Walk
      label="The Stelis server with the log, a page, and agents on a machine in the cloud and on a Mac, each machine claiming the commands of its group"
      width={960}
      height={420}
      steps={steps}
    >
      {(step) => {
        const shown = status[step] ?? null;
        const onVm = step === 3 || step === 4;
        const onLaptop = step === 5 || step === 6;

        return (
          <>
            <Page x={30} y={116} w={210} h={160} live={step === 2 || step === 6}>
              <Box x={50} y={162} w={100} h={38} radius={8} tone="yellow" fill="solid" live={step === 2} />
              <Text x={100} y={187} size={17} anchor="middle">
                Fix bug
              </Text>
              {shown !== null && (
                <g key={shown} className="sk-pop">
                  <Text x={50} y={242} tone={step === 6 ? "green" : "muted"}>
                    {shown}
                  </Text>
                </g>
              )}
            </Page>

            <Box x={300} y={24} w={360} h={372} live={step === 0} />
            <Text x={322} y={58} size={22}>
              Stelis server
            </Text>
            <Text x={638} y={58} size={15} anchor="end" tone="muted">
              keeps the log
            </Text>
            <Box x={310} y={78} w={340} h={306} tone="muted" />
            {step < 2 && (
              <Text x={480} y={236} anchor="middle" tone="muted">
                nothing recorded
              </Text>
            )}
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

            <Arrow from={[244, 182]} to={[296, 182]} state={arrowAt(step, 2)} />
            <Arrow from={[296, 236]} to={[244, 236]} state={arrowAt(step, 4, 6)} />

            {step >= 1 && (
              <g className="sk-pop">
                <Cloud x={735} y={22} w={200} h={122} tone="blue" live={onVm} />
                <Agent x={768} y={80} place="cloud" doing={vm[step]!} live={onVm} />
                <Name y={170} name="vm">
                  an agent in the cloud
                </Name>

                <Box x={750} y={232} w={170} h={96} tone="blue" fill="hachure" live={onLaptop} />
                <Line from={[750, 328]} to={[732, 344]} />
                <Line from={[920, 328]} to={[938, 344]} />
                <Line from={[730, 345]} to={[940, 345]} />
                <Agent x={766} y={262} place="macos" doing={laptop[step]!} live={onLaptop} />
                <Name y={372} name="laptop">
                  an agent on your Mac
                </Name>

                <Text x={702} y={210} size={15} anchor="middle" tone="muted">
                  HTTP
                </Text>
              </g>
            )}
            <Arrow from={[740, 100]} to={[664, 128]} bend={5} state={arrowAt(step, 1, 3, 4)} />
            <Arrow from={[744, 282]} to={[664, 254]} bend={-5} state={arrowAt(step, 1, 5, 6)} />
            {step === 3 && <Check x={702} y={90} />}
            {step === 5 && <Check x={702} y={290} />}
          </>
        );
      }}
    </Walk>
  );
}
