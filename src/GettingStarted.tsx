import { Code } from "./Code.tsx";
import { Layout } from "./Layout.tsx";

export function GettingStarted() {
  return (
    <Layout
      page="getting-started"
      sections={[
        ["install", "Install"],
        ["first-command", "A command, start to finish"],
        ["tests", "Tests"],
        ["templates", "Templates"],
        ["status", "Status"],
      ]}
    >
      <h1>Getting started</h1>
      <p className="lede">
        You need Node 24 or newer, pnpm, and an authenticated Claude CLI for
        the agents.
      </p>

      <section id="install">
        <h2>Install</h2>

        <Code>{`npm install -g stelisjs
stelis create my-project
cd my-project
pnpm install
pnpm stelis start`}</Code>

        <p>
          <code>stelis create</code> copies the <code>todos</code> template.
          Open <code>http://localhost:1236</code> for the todo list.
        </p>
      </section>

      <section id="first-command">
        <h2>A command, start to finish</h2>
        <p>
          Adding a todo in the template takes one event, one command and one
          handler.
        </p>

        <Code>{`// events/events.ts
export const TodoAdded = event(
  "TodoAdded",
  z.object({ todoId: z.uuid(), text: z.string().trim().min(1) }),
);

// commands/commands.ts
export const AddTodo = command(
  "AddTodo",
  z.object({ text: z.string().trim().min(1) }),
  { result: z.object({ todoId: z.uuid() }) },
);

// handlers/todos.ts
export const addTodo = defineHandler({
  trigger: AddTodo,
  handler: async ({ payload }, { emit }) => {
    const todoId = randomUUID();
    await emit(TodoAdded.create({ todoId, text: payload.text }));
    return { todoId };
  },
});`}</Code>

        <p>
          The handler goes into the <code>handlers</code> list of{" "}
          <code>config.ts</code>.
        </p>
      </section>

      <section id="tests">
        <h2>Tests</h2>

        <Code>{`pnpm test        # scenarios in the test process
pnpm test:e2e    # scenarios in Chromium
pnpm typecheck`}</Code>

        <p>
          The Chromium tests need a browser once. Run{" "}
          <code>npx playwright-core install chromium</code>, or use an
          installed Google Chrome.
        </p>
      </section>

      <section id="templates">
        <h2>Templates</h2>
        <p>
          The <code>job-search</code> template is a full project built from
          bots and workflows.
        </p>

        <Code>{`stelis create my-project --template job-search`}</Code>
      </section>

      <section id="status">
        <h2>Status</h2>
        <p>
          Stelis is at version 0.2 and MIT licensed. Commands and process
          managers that are in flight when the server stops do not resume.
        </p>
      </section>
    </Layout>
  );
}
