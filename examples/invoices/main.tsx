import { createRoot } from "react-dom/client";
import { MockWebSocket } from "../shared/mock-web-socket.ts";
import { App } from "./App.tsx";
import { answer } from "./chat.ts";
import { TooltipProvider } from "./components/ui/tooltip.tsx";
import "./prototype.css";

MockWebSocket.install();
window.fetch = answer;

createRoot(document.getElementById("root")!).render(
  <TooltipProvider>
    <App />
  </TooltipProvider>,
);
