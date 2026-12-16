import { Examples } from "./Examples.tsx";
import { Layout } from "./Layout.tsx";
import { LogFlow } from "./sketch/LogFlow.tsx";
import { Machines } from "./sketch/Machines.tsx";

export function Home() {
  return (
    <Layout
      page="home"
      sections={[
        ["how-it-works", "How it works"],
        ["examples", "Examples"],
        ["features", "Features"],
        ["agent-ready", "Agent ready"],
        ["status", "Status"],
      ]}
    >
      <h1>Stelis</h1>
      <p className="lede">
        Stelis is an open-source framework for building apps and workflows with
        event sourcing.
      </p>
      <p>
        In Stelis, the log is the source of truth. It stores commands, which
        say what should happen, and events, which say what did happen.
      </p>
      <p>
        Everything else works from that log. Web apps build their state from
        the events. Workflows react to events and send new commands. Agents
        send the same commands as your UI and read the log to find out what
        happened.
      </p>
      <p>
        If you remember Redux,{" "}
        <a href="https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing">
          event sourcing
        </a>{" "}
        is a similar idea, applied to the whole system instead of only the
        frontend. You already work this way in Git, where the commit history
        is the source of truth and your working copy is derived from it.
      </p>

      <section id="how-it-works">
        <h2>How it works</h2>
        <LogFlow />

        <h3>Control where commands are handled</h3>
        <Machines />
      </section>

      <section id="examples">
        <h2>Examples of what you can build</h2>
        <Examples />
      </section>

      <section id="features">
        <h2>Features</h2>
        <ul>
          <li>
            <strong>The audit log is built in.</strong>{" "}
            The log is the source of truth and the app computes its state from
            it, so the log cannot fall behind what the app did.
          </li>
          <li>
            <strong>An agent can debug the app.</strong>{" "}
            Every entry records the entry that caused it, so the agent follows
            cause to effect and does not guess from log files.
          </li>
          <li>
            <strong>The parts of the app need no webhooks between them.</strong>{" "}
            Events start the reactions and the workflows, and one reaction can
            have several triggers.
          </li>
          <li>
            <strong>The app is easy to review.</strong>{" "}
            Domain logic sits in handlers and projections, apart from storage,
            HTTP and the rest of the infrastructure.
          </li>
          <li>
            <strong>You can test a change against production history.</strong>{" "}
            Replay the log of production data through the change and check that
            the end result is what you expected.
          </li>
          <li>
            <strong>Workflows are built in.</strong>{" "}
            A workflow runs agent sessions and your own commands in order, and a
            bot is told when a step fails or has a question.
          </li>
          <li>
            <strong>Any command can be an MCP tool.</strong>{" "}
            You list it in the config, so you do not build an MCP server beside
            the app.
          </li>
          <li>
            <strong>Plugins hook outside systems such as Discord into the app</strong>{" "}
            using the same commands and events architecture.
          </li>
          <li>
            <strong>Stelis is built with TypeScript</strong>, but it is easy to
            port to other languages if the architecture proves to be useful.
          </li>
        </ul>
      </section>

      <section id="agent-ready">
        <h2>Make your product agent ready</h2>
        <p>
          Agents pick services the way people pick apps. They choose the
          service with clear commands, clear prices and results a program
          can read. Reasons why Stelis is a good fit for this:
        </p>
        <ul>
          <li>
            <strong>Every command is ready for an agent to call.</strong>{" "}
            It already has a name, an input schema and a result, so you write
            no second API for agents.
          </li>
          <li>
            <strong>The agent gets a result it can read.</strong>{" "}
            A command returns its status and the events it caused.
          </li>
          <li>
            <strong>The agent can recover from a lost reply.</strong>{" "}
            It reads the log to see what happened before it tries again.
          </li>
          <li>
            <strong>The bill can come from the log.</strong>{" "}
            The log holds every command a customer sent, so you compute usage
            from it.
          </li>
        </ul>
        <p>
          <strong>
            However, the current version (0.2.0) is not ready to serve outside
            customers.
          </strong>{" "}
          It has no authentication for customers, no separation between them,
          no rate limits and no billing. That work is in progress.
        </p>
      </section>

      <section id="status">
        <h2>Status</h2>
        <p>
          Stelis is at version 0.2 and MIT licensed. The API has no
          authentication yet, so for now it is meant for local use. Commands
          and process managers that are in flight when the server stops do not
          resume.
        </p>
      </section>
    </Layout>
  );
}
