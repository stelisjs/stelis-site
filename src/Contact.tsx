import { Layout } from "./Layout.tsx";

export function Contact() {
  return (
    <Layout page="contact" sections={[]}>
      <h1>Contact</h1>
      <p className="lede">
        Stelis is developed in the open on GitHub. Bugs, questions and ideas
        go there.
      </p>
      <p>
        <a href="https://github.com/stelisjs/stelis/issues">
          Open an issue on GitHub
        </a>{" "}
        to report a bug, ask how something works or propose a change. For a
        bug, say which version of Stelis you run and what you expected to
        happen.
      </p>
      <p>
        Or contact me personally{" "}
        <a href="mailto:domagoj.kriskovic@gmail.com">via email</a>.
      </p>
    </Layout>
  );
}
