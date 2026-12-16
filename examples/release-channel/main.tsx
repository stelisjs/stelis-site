import { createRoot } from "react-dom/client";
import { MockWebSocket } from "../shared/mock-web-socket.ts";
import { App } from "./App.tsx";
import { answer } from "./server.ts";
import "./prototype.css";

MockWebSocket.install();
window.fetch = answer;
localStorage.setItem(
  "stelis.chat.selected",
  JSON.stringify({ channel: "release-2-4" }),
);

createRoot(document.getElementById("root")!).render(<App />);
