import { createRoot } from "react-dom/client";
import { Contact } from "./Contact.tsx";
import { GettingStarted } from "./GettingStarted.tsx";
import { Home } from "./Home.tsx";
import "./site.css";

const pages = {
  home: Home,
  "getting-started": GettingStarted,
  contact: Contact,
};

const root = document.getElementById("root")!;
const Page = pages[root.dataset.page as keyof typeof pages];

createRoot(root).render(<Page />);
