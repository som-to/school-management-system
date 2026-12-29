import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, expect } from "vitest";
import { server } from "./server";

// jsdom has no layout, so give the charts the browser feature they ask for.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Pages turn failed requests into error messages, so a request that a test did not
// plan for would go unnoticed. Collect them here and fail the test instead.
const unplanned: string[] = [];
server.events.on("request:unhandled", ({ request }) => {
  unplanned.push(`${request.method} ${request.url}`);
});

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  cleanup();
  expect(unplanned.splice(0), "requests the test did not plan for").toEqual([]);
  server.resetHandlers();
  localStorage.clear();
});
afterAll(() => server.close());
