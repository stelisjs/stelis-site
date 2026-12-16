import type { ReactNode } from "react";

// A sketch is an SVG in public/sketches, exported from Excalidraw with "Background" off and "Embed scene" on.
export function Sketch({
  name,
  alt,
  wide = false,
  children,
}: {
  name: string;
  alt: string;
  wide?: boolean;
  children: ReactNode;
}) {
  const src = `sketches/${name}.svg`;
  return (
    <figure className={wide ? "sketch wide" : "sketch"}>
      <a href={src}>
        <img src={src} alt={alt} loading="lazy" />
      </a>
      <figcaption>{children}</figcaption>
    </figure>
  );
}
