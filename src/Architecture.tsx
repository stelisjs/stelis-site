import { Code } from "./Code.tsx";
import { Layout } from "./Layout.tsx";
import { Sketch } from "./Sketch.tsx";

export function Architecture() {
  return (
    <Layout
      page="architecture"
      sections={[
        ["log", "The log"],
        ["layers", "Layers"],
        ["machines", "More than one machine"],
      ]}
    >
      <h1>Architecture</h1>
      <p className="lede">
        Stelis keeps one log of every command and event. This page covers what
        goes into that log, how the code is layered, and how several machines
        share the work.
      </p>

      <section id="log">
        <h2>The log</h2>
        <p>
          The log is the single, ordered, append-only history of all events and
          commands. A Stelis project is a config file and these definitions.
        </p>

        <dl>
          <dt>Event</dt>
          <dd>A fact that happened, with a name and a payload.</dd>
          <dt>Command</dt>
          <dd>
            A request for exactly one handler to act. The log records how it
            ended.
          </dd>
          <dt>Handler</dt>
          <dd>
            The one reaction to a command. It may append events and send more
            commands.
          </dd>
          <dt>Process manager</dt>
          <dd>
            A reaction to events or a cron schedule. It sends commands and
            never appends events itself.
          </dd>
          <dt>Projection</dt>
          <dd>State derived by folding events through a pure reducer.</dd>
        </dl>

        <Sketch
          name="flow"
          alt="A command reaches its handler, which appends events that projections fold"
        >
          A command reaches its handler, the handler appends events, and
          projections fold them into state.
        </Sketch>
      </section>

      <section id="layers">
        <h2>Layers</h2>
        <p>
          Stelis is built as ports and adapters. The domain and its use cases
          live in <code>core/</code> and know nothing about SQLite, Postgres,
          terminals, the file system or HTTP. Each of those has its own adapter
          under <code>adapters/</code>.
        </p>

        <Sketch
          name="layers"
          alt="The layers of Stelis and the direction of their imports"
          wide
        >
          Imports point inward, toward <code>core/</code>.
        </Sketch>

        <table>
          <tbody>
            <tr>
              <td>
                <code>core/</code>
              </td>
              <td>
                Domain, use cases and ports. It imports only <code>zod</code>,{" "}
                <code>uuidv7</code> and <code>shared/</code>.
              </td>
            </tr>
            <tr>
              <td>
                <code>adapters/</code>
              </td>
              <td>
                One directory per piece of infrastructure. An adapter never
                imports another adapter.
              </td>
            </tr>
            <tr>
              <td>
                <code>main/</code>
              </td>
              <td>Builds the object graph that runs on every runtime.</td>
            </tr>
            <tr>
              <td>
                <code>platforms/</code>
              </td>
              <td>
                One folder per runtime, <code>node/</code> and{" "}
                <code>cloudflare/</code>.
              </td>
            </tr>
            <tr>
              <td>
                <code>client/</code>, <code>react/</code>
              </td>
              <td>
                A Node SDK and React components. Both reach the server over
                HTTP.
              </td>
            </tr>
          </tbody>
        </table>

        <p>
          <code>pnpm lint</code> rejects an import that breaks these rules.
        </p>
      </section>

      <section id="machines">
        <h2>More than one machine</h2>
        <p>
          Some handlers need a machine that has the repository and the tools.
          List those handlers under a group in the config. The API process
          serves UIs and runs every handler outside a group. A machine is a{" "}
          <code>stelis start</code> process without the API. It runs the groups
          you give it and claims their commands, so each command runs on one
          machine only.
        </p>

        <Code>{`STELIS_TOKEN=… pnpm stelis start --api local
STELIS_TOKEN=… pnpm stelis start macOs --name laptop`}</Code>

        <Sketch
          name="machines"
          alt="The API process and two machines claiming commands"
        >
          Machines reach the API process over HTTP and claim the commands of
          their groups.
        </Sketch>
      </section>

      <p className="next">
        Next: <a href="getting-started.html">Getting started</a>
      </p>
    </Layout>
  );
}
