import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const root = import.meta.dirname;
const stelis = join(root, "../orchideventsourcing");

const examples = readdirSync(join(root, "examples")).filter((name) =>
  existsSync(join(root, "examples", name, "index.html")),
);

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  resolve: { dedupe: ["react", "react-dom"] },
  server: { port: 4400, strictPort: true, fs: { allow: [root, stelis] } },
  build: {
    rollupOptions: {
      input: {
        index: join(root, "index.html"),
        architecture: join(root, "architecture.html"),
        "getting-started": join(root, "getting-started.html"),
        ...Object.fromEntries(
          examples.map((name) => [
            `examples/${name}`,
            join(root, "examples", name, "index.html"),
          ]),
        ),
      },
    },
  },
});
