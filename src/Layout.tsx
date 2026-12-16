import { Flower } from "lucide-react";
import { useEffect, type ReactNode } from "react";

export type PageId = "home" | "architecture" | "getting-started";

const pages: Array<{ id: PageId; href: string; label: string }> = [
  { id: "home", href: "index.html", label: "Stelis" },
  { id: "architecture", href: "architecture.html", label: "Architecture" },
  { id: "getting-started", href: "getting-started.html", label: "Getting started" },
];

export function Layout({
  page,
  sections,
  children,
}: {
  page: PageId;
  sections: Array<[id: string, label: string]>;
  children: ReactNode;
}) {
  useEffect(() => {
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, []);

  return (
    <div className="page">
      <aside className="sidebar">
        <a className="brand" href="index.html">
          <Flower size={22} aria-hidden="true" />
          Stelis
        </a>
        <nav aria-label="Pages">
          {pages.flatMap(({ id, href, label }) => [
            <a key={id} href={href} aria-current={id === page ? "page" : undefined}>
              {label}
            </a>,
            id === page && (
              <div key="sections" className="sub">
                {sections.map(([section, title]) => (
                  <a key={section} href={`#${section}`}>
                    {title}
                  </a>
                ))}
              </div>
            ),
          ])}
          <a className="ext" href="https://github.com/domagojk/orchideventsourcing">
            GitHub
          </a>
          <a href="https://www.npmjs.com/package/stelisjs">npm</a>
        </nav>
      </aside>

      <main>
        {children}
        <footer>
          MIT license. Flower icon by{" "}
          <a href="https://lucide.dev/icons/flower">Lucide</a>.
        </footer>
      </main>
    </div>
  );
}
