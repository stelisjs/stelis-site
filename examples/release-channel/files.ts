export type BotId = "scribe" | "docs" | "herald" | "tracer";

export const bots: Record<
  BotId,
  {
    name: string;
    avatar:
      | "attentive-hexagon"
      | "curious-pebble"
      | "excited-flower"
      | "curious-lion";
    folder: string;
    repository: string;
    about: string;
    skills: string[];
  }
> = {
  scribe: {
    name: "Scribe",
    avatar: "attentive-hexagon",
    folder: "/Users/dana/code/beacon",
    repository: "northwind/beacon",
    about: "The app's source and its git history",
    skills: ["changelog", "release-notes"],
  },
  docs: {
    name: "Docs",
    avatar: "curious-pebble",
    folder: "/Users/dana/code/beacon-docs",
    repository: "northwind/beacon-docs",
    about: "The documentation site and its theme",
    skills: ["upgrade-guide", "docs-page"],
  },
  herald: {
    name: "Herald",
    avatar: "excited-flower",
    folder: "/Users/dana/code/beacon-web",
    repository: "northwind/beacon-web",
    about: "The marketing site, its components and brand",
    skills: ["announce", "one-pager"],
  },
  tracer: {
    name: "Tracer",
    avatar: "curious-lion",
    folder: "/Users/dana/code/release-desk",
    repository: "this Stelis project",
    about: "Answers from the whole event log",
    skills: ["read-log", "trace-entry"],
  },
};

export type FileKey =
  | "notes1"
  | "notes2"
  | "guide"
  | "launch1"
  | "launch2"
  | "sheet1"
  | "sheet2";

export type FileDoc = {
  key: FileKey;
  attachmentId: string;
  filename: string;
  size: number;
  bot: BotId;
  path: string;
  version: number;
  kind: "markdown" | "html" | "pdf";
  document: string;
  thumbnail: string;
};

type Parts = { css: string; body: string };

function escape(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;");
}

function inline(text: string): string {
  return escape(text)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`(.+?)`/g, "<code>$1</code>");
}

function markdown(source: string): Parts {
  const html: string[] = [];
  let listed = false;
  for (const line of source.trim().split("\n")) {
    const item = /^- (.*)$/.exec(line);
    if (item) {
      html.push(`${listed ? "" : "<ul>"}<li>${inline(item[1] ?? "")}</li>`);
      listed = true;
      continue;
    }
    if (listed) {
      html.push("</ul>");
      listed = false;
    }
    const heading = /^(#+) (.*)$/.exec(line);
    if (heading) {
      const level = heading[1]?.length ?? 1;
      html.push(`<h${level}>${inline(heading[2] ?? "")}</h${level}>`);
    } else if (line.trim() !== "") {
      html.push(`<p>${inline(line)}</p>`);
    }
  }
  if (listed) {
    html.push("</ul>");
  }
  return page(
    `body{max-width:42rem;margin:0 auto;padding:2rem 2rem 4rem;line-height:1.6}
     h1{font-size:1.6rem;margin:0 0 .25rem}
     h2{font-size:.8rem;letter-spacing:.06em;text-transform:uppercase;color:#6b7280;margin:2rem 0 .5rem;padding-bottom:.35rem;border-bottom:1px solid #e5e7eb}
     ul{padding-left:1.1rem;margin:0}li{margin:.35rem 0}p{margin:.25rem 0;color:#4b5563}`,
    html.join(""),
  );
}

function page(css: string, body: string): Parts {
  return {
    css: `*{box-sizing:border-box}
    body{margin:0;font:15px/1.5 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;color:#111827;background:#fff}
    code{font:.86em ui-monospace,SFMono-Regular,Menlo,monospace;background:#f3f4f6;border-radius:4px;padding:.1em .35em}
    ${css}`,
    body,
  };
}

const SHOT = { width: 720, height: 440, bar: 56 };

export const thumbnailRatio = `${SHOT.width} / ${SHOT.height + SHOT.bar}`;

function thumbnail(
  key: FileKey,
  filename: string,
  version: number,
  kind: FileDoc["kind"],
  { css, body }: Parts,
): string {
  const label = { markdown: "MD", html: "HTML", pdf: "PDF" }[kind];
  const height = SHOT.height + SHOT.bar;
  const text = SHOT.height + 35;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SHOT.width}" height="${height}" viewBox="0 0 ${SHOT.width} ${height}" data-file="${key}">
    <style>${css}</style>
    <foreignObject width="${SHOT.width}" height="${SHOT.height}"><body xmlns="http://www.w3.org/1999/xhtml">${body}</body></foreignObject>
    <rect y="${SHOT.height}" width="${SHOT.width}" height="${SHOT.bar}" fill="#111827"/>
    <rect x="16" y="${SHOT.height + 14}" width="62" height="28" rx="6" fill="#374151"/>
    <text x="47" y="${SHOT.height + 34}" text-anchor="middle" font-family="ui-monospace,Menlo,monospace" font-size="15" font-weight="700" fill="#e5e7eb">${label}</text>
    <text x="92" y="${text}" font-family="system-ui,sans-serif" font-size="21" font-weight="600" fill="#ffffff">${filename}</text>
    ${
      version > 1
        ? `<text x="${SHOT.width - 18}" y="${text}" text-anchor="end" font-family="system-ui,sans-serif" font-size="18" fill="#a5b4fc">version ${version}</text>`
        : ""
    }
    <rect x="1" y="1" width="${SHOT.width - 2}" height="${height - 2}" fill="none" stroke="#9ca3af" stroke-width="2"/>
  </svg>`;
}

function notes(sso: string): Parts {
  return markdown(`
# Beacon 2.4

Released Thursday 17 December 2026 · 12 changes since 2.3.0

## New
- ${sso}
- **Scheduled maintenance windows.** Announce planned work ahead of time. Subscribers get a reminder an hour before it starts.
- **SMS notifications.** Subscribers can follow an incident by text message.

## Improved
- The incident timeline loads three times faster on pages with a long history.
- Component groups can be reordered by dragging.
- Webhook deliveries retry with backoff for 24 hours.
- The embedded widget follows the visitor's dark mode setting.

## Fixed
- Uptime percentages no longer count paused monitors.
- Email subscribers are not notified twice when an incident is edited.
- The RSS feed escapes ampersands in incident titles.
- Exported reports respect the page's time zone.

## Breaking
- The config key \`notify.email_from\` is now \`notifications.email.from\`. The old key stops the server at start. Run \`beacon config migrate\` before you upgrade.
`);
}

const guide = page(
  `body{display:grid;grid-template-columns:13rem 1fr;min-height:100vh}
   nav{background:#f8fafc;border-right:1px solid #e2e8f0;padding:1.25rem 1rem;font-size:.85rem}
   nav b{display:flex;align-items:center;gap:.4rem;font-size:.95rem;margin-bottom:1.25rem}
   nav b i{width:.7rem;height:.7rem;border-radius:50%;background:#0d9488;display:inline-block}
   nav small{display:block;margin:1rem 0 .35rem;color:#64748b;text-transform:uppercase;letter-spacing:.06em;font-size:.68rem}
   nav a{display:block;padding:.3rem .5rem;border-radius:6px;color:#334155}
   nav a.on{background:#ccfbf1;color:#0f766e;font-weight:600}
   main{padding:2rem 2.5rem 4rem;max-width:44rem;min-width:0}
   h1{font-size:1.7rem;margin:0 0 .5rem}h2{font-size:1.05rem;margin:2rem 0 .5rem}
   p{color:#475569;margin:.5rem 0}
   .note{border:1px solid #fde68a;background:#fffbeb;border-radius:8px;padding:.75rem 1rem;color:#92400e;margin:1rem 0}
   pre{background:#0f172a;color:#e2e8f0;border-radius:8px;padding:.85rem 1rem;font:.8rem/1.6 ui-monospace,Menlo,monospace;overflow:auto;margin:.5rem 0}
   pre .del{color:#fca5a5}pre .add{color:#86efac}
   ol{padding-left:1.2rem;color:#475569}li{margin:.4rem 0}`,
  `<nav>
     <b><i></i>Beacon docs</b>
     <small>Start</small><a>Install</a><a>Configuration</a>
     <small>Upgrade guides</small><a class="on">Upgrade to 2.4</a><a>Upgrade to 2.3</a><a>Upgrade to 2.2</a>
     <small>Reference</small><a>Config keys</a><a>CLI</a><a>API</a>
   </nav>
   <main>
     <h1>Upgrade to 2.4</h1>
     <p>2.4 has one breaking change. Everything else upgrades in place.</p>
     <div class="note"><strong>Before you upgrade:</strong> a server on 2.4 does not start while the old email key is in its config.</div>
     <h2>1. Rename the email key</h2>
     <p>In <code>beacon.yml</code>:</p>
     <pre><span class="del">- notify:
-   email_from: status@example.com</span>
<span class="add">+ notifications:
+   email:
+     from: status@example.com</span></pre>
     <p>Or let the CLI do it. It rewrites the file and keeps a copy beside it.</p>
     <pre>$ beacon config migrate
Renamed notify.email_from to notifications.email.from
Kept the old file as beacon.yml.bak</pre>
     <h2>2. Upgrade</h2>
     <pre>$ beacon upgrade 2.4</pre>
     <h2>3. Check it worked</h2>
     <ol>
       <li>Run <code>beacon doctor</code>. It lists every config key it did not recognise.</li>
       <li>Send a test notification from <strong>Settings → Notifications</strong>.</li>
     </ol>
   </main>`,
);

function launch(enterprise: boolean): Parts {
  return page(
    `body{background:#f8fafc}
     header{display:flex;align-items:center;gap:1.5rem;padding:1rem 2rem;font-size:.85rem;color:#475569}
     header b{display:flex;align-items:center;gap:.4rem;color:#0f172a;font-size:1rem;margin-right:auto}
     header b i{width:.8rem;height:.8rem;border-radius:50%;background:#0d9488;display:inline-block}
     header a.cta,.hero a.cta{background:#0f172a;color:#fff;padding:.45rem .9rem;border-radius:999px;font-weight:600}
     .hero{text-align:center;padding:3.5rem 2rem 3rem;background:radial-gradient(60rem 20rem at 50% 0,#ccfbf1,transparent)}
     .pill{display:inline-block;border:1px solid #99f6e4;background:#fff;color:#0f766e;border-radius:999px;padding:.2rem .7rem;font-size:.75rem;font-weight:600}
     h1{font-size:2.6rem;line-height:1.1;letter-spacing:-.02em;margin:1rem auto .75rem;max-width:34rem}
     .hero p{color:#475569;max-width:30rem;margin:0 auto 1.5rem;font-size:1.05rem}
     .hero a.ghost{margin-left:.75rem;color:#0f172a;font-weight:600}
     .cards{display:grid;grid-template-columns:repeat(3,1fr);gap:1rem;padding:0 2rem 2rem;max-width:60rem;margin:0 auto}
     .card{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:1.25rem}
     .card .icon{width:2.2rem;height:2.2rem;border-radius:10px;background:#ccfbf1;display:grid;place-items:center;font-size:1.1rem;margin-bottom:.9rem}
     .card h3{margin:0 0 .35rem;font-size:1rem;display:flex;align-items:center;gap:.5rem}
     .card p{margin:0;color:#64748b;font-size:.88rem}
     .tag{font-size:.65rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;background:#0f172a;color:#fff;border-radius:999px;padding:.15rem .5rem}
     footer{text-align:center;color:#64748b;font-size:.82rem;padding:0 2rem 3rem}`,
    `<header><b><i></i>Beacon</b><a>Product</a><a>Pricing</a><a>Docs</a><a class="cta">Start free</a></header>
     <section class="hero">
       <span class="pill">New in Beacon 2.4</span>
       <h1>Tell customers before they ask.</h1>
       <p>Plan maintenance in the open, reach subscribers by text message, and let your team sign in the way they already do.</p>
       <a class="cta">Upgrade to 2.4</a><a class="ghost">Read the release notes →</a>
     </section>
     <section class="cards">
       <div class="card"><div class="icon">🗓</div><h3>Maintenance windows</h3><p>Announce planned work ahead of time. Subscribers get a reminder an hour before it starts.</p></div>
       <div class="card"><div class="icon">💬</div><h3>SMS notifications</h3><p>Subscribers follow an incident by text message, without opening their inbox.</p></div>
       <div class="card"><div class="icon">🔐</div><h3>Single sign-on${enterprise ? ' <span class="tag">Enterprise</span>' : ""}</h3><p>${
         enterprise
           ? "Sign in through Okta, Entra ID or any SAML 2.0 provider. Included in the Enterprise plan."
           : "Sign in through Okta, Entra ID or any SAML 2.0 provider. Included in every plan."
       }</p></div>
     </section>
     <footer>Also in 2.4: a timeline that loads three times faster, drag to reorder component groups, and 4 fixes.</footer>`,
  );
}

function sheet(enterprise: boolean): Parts {
  const sso = enterprise
    ? "<td>—</td><td>—</td><td>✓</td>"
    : "<td>✓</td><td>✓</td><td>✓</td>";
  return page(
    `body{background:#52525b;padding:1.5rem;display:flex;justify-content:center}
     .sheet{background:#fff;width:100%;max-width:38rem;aspect-ratio:1/1.414;padding:2.5rem;box-shadow:0 8px 30px rgb(0 0 0/.35);font-size:.82rem}
     .top{display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #0f172a;padding-bottom:.75rem}
     .top b{display:flex;align-items:center;gap:.4rem;font-size:1rem}
     .top b i{width:.8rem;height:.8rem;border-radius:50%;background:#0d9488;display:inline-block}
     .top span{color:#64748b;font-size:.72rem}
     h1{font-size:1.5rem;margin:1.25rem 0 .25rem;letter-spacing:-.01em}
     h2{font-size:.7rem;letter-spacing:.08em;text-transform:uppercase;color:#0f766e;margin:1.4rem 0 .4rem}
     p{margin:.3rem 0;color:#334155}
     dl{margin:0;display:grid;grid-template-columns:9.5rem 1fr;gap:.45rem 1rem}
     dt{font-weight:700}dd{margin:0;color:#334155}
     table{width:100%;border-collapse:collapse;margin-top:.25rem}
     th,td{border-bottom:1px solid #e2e8f0;padding:.4rem .5rem;text-align:center}
     th:first-child,td:first-child{text-align:left}th{font-size:.7rem;color:#64748b;font-weight:600}
     .foot{margin-top:1.5rem;border:1px solid #fde68a;background:#fffbeb;border-radius:6px;padding:.6rem .8rem;color:#92400e}`,
    `<div class="sheet">
       <div class="top"><b><i></i>Beacon</b><span>Sales one-pager · 2.4 · 17 December 2026</span></div>
       <h1>What to tell customers about 2.4</h1>
       <p>Three things they can see on day one, and who to mention each to.</p>
       <h2>What is new</h2>
       <dl>
         <dt>Maintenance windows</dt><dd>For teams that deploy on a schedule. Planned work is announced ahead and subscribers are reminded an hour before.</dd>
         <dt>SMS notifications</dt><dd>For customers whose own users are not at a desk: logistics, retail, field service.</dd>
         <dt>Single sign-on</dt><dd>${
           enterprise
             ? "For security reviews. SAML 2.0 with Okta, Entra ID and others. Enterprise plan only: lead with it in upgrade conversations."
             : "For security reviews. SAML 2.0 with Okta, Entra ID and others. Included in every plan."
         }</dd>
       </dl>
       <h2>Which plan has what</h2>
       <table>
         <tr><th></th><th>Starter</th><th>Team</th><th>Enterprise</th></tr>
         <tr><td>Maintenance windows</td><td>✓</td><td>✓</td><td>✓</td></tr>
         <tr><td>SMS notifications</td><td>—</td><td>✓</td><td>✓</td></tr>
         <tr><td>Single sign-on</td>${sso}</tr>
       </table>
       <div class="foot"><strong>Self-hosted customers:</strong> one config key was renamed. Point them to the "Upgrade to 2.4" guide before they upgrade.</div>
     </div>`,
  );
}

function file(
  key: FileKey,
  bot: BotId,
  path: string,
  version: number,
  kind: FileDoc["kind"],
  size: number,
  parts: Parts,
): FileDoc {
  const filename = path.split("/").at(-1) ?? path;
  return {
    key,
    attachmentId: crypto.randomUUID(),
    filename,
    size,
    bot,
    path,
    version,
    kind,
    document: `<!doctype html><html><head><meta charset="utf-8"><style>${parts.css}</style></head><body>${parts.body}</body></html>`,
    thumbnail: thumbnail(key, filename, version, kind, parts),
  };
}

const everyone = "**Single sign-on with SAML.** Sign in through Okta, Entra ID or any SAML 2.0 provider.";
const enterpriseOnly =
  "**Single sign-on with SAML, on the Enterprise plan.** Sign in through Okta, Entra ID or any SAML 2.0 provider.";

export const files: Record<FileKey, FileDoc> = {
  notes1: file("notes1", "scribe", "docs/releases/release-notes-2.4.md", 1, "markdown", 1_482, notes(everyone)),
  notes2: file("notes2", "scribe", "docs/releases/release-notes-2.4.md", 2, "markdown", 1_507, notes(enterpriseOnly)),
  guide: file("guide", "docs", "build/upgrade/upgrade-to-2.4.html", 1, "html", 18_240, guide),
  launch1: file("launch1", "herald", "mockups/launch-page.html", 1, "html", 24_911, launch(false)),
  launch2: file("launch2", "herald", "mockups/launch-page.html", 2, "html", 25_034, launch(true)),
  sheet1: file("sheet1", "herald", "sales/sales-one-pager.pdf", 1, "pdf", 96_300, sheet(false)),
  sheet2: file("sheet2", "herald", "sales/sales-one-pager.pdf", 2, "pdf", 96_512, sheet(true)),
};

export function attachmentOf(key: FileKey) {
  const { attachmentId, filename, size } = files[key];
  return { attachmentId, filename, mediaType: "image/svg+xml", size };
}
