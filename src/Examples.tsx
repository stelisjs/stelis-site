import { ExternalLink, Play, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { examples, type Example } from "./examples.ts";

const lightDismiss = "closedBy" in HTMLDialogElement.prototype;

function linked(): Example | undefined {
  const slug = new URLSearchParams(location.search).get("example");
  return examples.find((example) => example.slug === slug);
}

function link(example: Example | undefined) {
  const search = example === undefined ? "" : `?example=${example.slug}`;
  history.replaceState(null, "", `${location.pathname}${search}${location.hash}`);
}

function outside(event: React.PointerEvent, dialog: HTMLDialogElement): boolean {
  const box = dialog.getBoundingClientRect();
  return (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  );
}

function Walkthrough({ example, onClose }: { example: Example; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);
  const src = `examples/${example.slug}/`;

  useEffect(() => {
    if (!dialog.current?.open) {
      dialog.current?.showModal();
    }
  }, []);

  return (
    <dialog
      ref={dialog}
      className="walkthrough"
      aria-labelledby="walkthrough-title"
      onClose={onClose}
      onPointerDown={(event) => {
        pressedOutside.current = !lightDismiss && outside(event, event.currentTarget);
      }}
      onPointerUp={(event) => {
        if (pressedOutside.current && outside(event, event.currentTarget)) {
          event.currentTarget.close();
        }
      }}
      {...{ closedby: "any" }}
    >
      <header>
        <h1 id="walkthrough-title">{example.title}</h1>
        <a href={src} target="_blank" rel="noreferrer" aria-label="Open in a new tab" title="Open in a new tab">
          <ExternalLink size={16} aria-hidden="true" />
        </a>
        <form method="dialog">
          <button aria-label="Close" title="Close">
            <X size={18} aria-hidden="true" />
          </button>
        </form>
      </header>
      <iframe
        src={src}
        title={example.title}
        onLoad={(event) => {
          const page = event.currentTarget.contentWindow;
          page?.addEventListener("keydown", (key) => {
            if (key.key === "Escape" && !key.defaultPrevented) {
              dialog.current?.close();
            }
          });
          page?.focus();
        }}
      />
    </dialog>
  );
}

export function Examples() {
  const [open, setOpen] = useState(linked);

  function show(example: Example | undefined) {
    setOpen(example);
    link(example);
  }

  return (
    <>
      <div className="examples">
        {examples.map((example) => (
          <article key={example.slug} className="example">
            {example.app === undefined ? (
              <button
                type="button"
                className="example-preview"
                tabIndex={-1}
                aria-hidden="true"
                onClick={() => show(example)}
              >
                <img
                  src={`previews/${example.slug}.webp`}
                  alt=""
                  width={1600}
                  height={1000}
                  loading="lazy"
                />
              </button>
            ) : (
              <a className="example-preview" href={example.app.url} tabIndex={-1} aria-hidden="true">
                <img
                  src={example.app.preview}
                  alt=""
                  width={example.app.width}
                  height={example.app.height}
                  loading="lazy"
                />
              </a>
            )}
            <div>
              <h3>{example.title}</h3>
              <p>{example.text}</p>
              <div className="example-links">
                {example.app !== undefined && (
                  <a className="example-open" href={example.app.url}>
                    <ExternalLink size={13} aria-hidden="true" />
                    {example.app.name} on GitHub
                  </a>
                )}
                <button
                  type="button"
                  className="example-open"
                  aria-label={`Open the walkthrough: ${example.title}`}
                  onClick={() => show(example)}
                >
                  <Play size={13} aria-hidden="true" />
                  Open the walkthrough
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {open !== undefined && (
        <Walkthrough key={open.slug} example={open} onClose={() => show(undefined)} />
      )}
    </>
  );
}
