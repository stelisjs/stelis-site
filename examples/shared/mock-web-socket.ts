import type { Envelope } from "stelisjs/react";

export class MockWebSocket extends EventTarget {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSING = 2;
  static readonly CLOSED = 3;

  static instances: MockWebSocket[] = [];

  static install(): void {
    MockWebSocket.instances = [];
    (globalThis as { WebSocket?: unknown }).WebSocket = MockWebSocket;
  }

  static get last(): MockWebSocket {
    const instance = MockWebSocket.instances.at(-1);
    if (instance === undefined) {
      throw new Error("No WebSocket was opened.");
    }
    return instance;
  }

  readonly url: string;
  readyState = MockWebSocket.CONNECTING;

  constructor(url: string) {
    super();
    this.url = url;
    MockWebSocket.instances.push(this);
    queueMicrotask(() => this.open());
  }

  get closed(): boolean {
    return this.readyState === MockWebSocket.CLOSED;
  }

  send(): void {}

  close(): void {
    if (this.closed) {
      return;
    }
    this.readyState = MockWebSocket.CLOSED;
    this.dispatchEvent(new Event("close"));
  }

  open(): void {
    if (this.readyState !== MockWebSocket.CONNECTING) {
      return;
    }
    this.readyState = MockWebSocket.OPEN;
    this.dispatchEvent(new Event("open"));
  }

  deliver(...events: Partial<Envelope>[]): void {
    for (const event of events) {
      this.#message({ type: "event", event });
    }
  }

  caughtUp(): void {
    this.#message({ type: "caught-up" });
  }

  #message(message: unknown): void {
    this.open();
    this.dispatchEvent(
      new MessageEvent("message", { data: JSON.stringify(message) }),
    );
  }
}
