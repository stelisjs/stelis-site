import { Examples } from "./Examples.tsx";
import { Layout } from "./Layout.tsx";
import { Sketch } from "./Sketch.tsx";

export function Home() {
  return (
    <Layout
      page="home"
      sections={[
        ["examples", "Examples"],
        ["features", "Features"],
        ["architecture", "Architecture"],
        ["status", "Status"],
      ]}
    >
      <h1>Stelis</h1>
      <p className="lede">
        Stelis is a TypeScript framework for building apps and workflows with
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

      <section id="examples">
        <h2>What you can build</h2>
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
        </ul>
      </section>

      <section id="architecture">
        <h2>Architecture</h2>
        <p>
          An app is made of a few kinds of definition. The folders of a project
          are named after them.
        </p>

        <Sketch
          name="blocks"
          alt="A command reaches its handler, the handler records an event, a process manager reacts with another command, and a projection feeds the page"
        >
          How the building blocks pass work to each other.
        </Sketch>

        <h3>Events record what happened</h3>
        <p>
          An event is a fact with a name and a typed payload, such as{" "}
          <code>OrderPlaced</code> or <code>InvoiceSent</code>. Stelis appends
          every event to the log and never changes it. Together the events are
          the data model of the app. You wrote it down, so nothing in the app
          has to guess it, an agent included.
        </p>

        <h3>Commands ask for something to happen</h3>
        <p>
          A command has exactly one handler. The handler checks your rules,
          then records events or rejects the command. A button on a page, a
          script and an agent all send the same command and meet the same
          rules.
        </p>
        <p>
          A query is the read-only counterpart. Its handler answers and the log
          records nothing.
        </p>

        <h3>Process managers react</h3>
        <p>
          A process manager runs when an event arrives or on a cron schedule,
          and sends commands. These are the triggers you would otherwise wire
          up by hand.
        </p>

        <h3>Projections hold the state</h3>
        <p>
          A projection folds events into state with a pure reducer. Open
          orders, this week's output and the unread count are all projections.
          Handlers read them to check rules and pages read them to draw. When a
          query needs a real database, a read model keeps a SQLite database up
          to date from the events.
        </p>

        <h3>Pages show it</h3>
        <p>
          A page is a React app that Stelis serves. It folds projections in the
          browser and receives each new log entry over one WebSocket, so the
          screen changes when a colleague or a bot records something.
        </p>

        <h3>Plugins connect other apps</h3>
        <p>
          A plugin adds another service's commands and events to yours. The
          Google Calendar plugin reads calendar events. The Discord plugin
          sends and receives messages. The OpenRouter plugin generates images.
        </p>
      </section>

      <section id="status">
        <h2>Status</h2>
        <p>
          Stelis is at version 0.1 and MIT licensed. The API has no
          authentication and is meant for local use. Commands and process
          managers that are in flight when the server stops do not resume.
        </p>
        <p>
          <a href="architecture.html">Architecture</a> explains the log, the
          layers of the code and how machines share the work.{" "}
          <a href="getting-started.html">Getting started</a> creates a project
          from a template in five commands.
        </p>
      </section>
    </Layout>
  );
}
