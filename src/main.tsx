import { createRoot } from "react-dom/client";
import { Architecture } from "./Architecture.tsx";
import { GettingStarted } from "./GettingStarted.tsx";
import { Home } from "./Home.tsx";
import "./site.css";

const pages = {
  home: Home,
  architecture: Architecture,
  "getting-started": GettingStarted,
};

const root = document.getElementById("root")!;
const Page = pages[root.dataset.page as keyof typeof pages];

createRoot(root).render(<Page />);
