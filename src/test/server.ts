import { http, HttpResponse, type JsonBodyType } from "msw";
import { setupServer } from "msw/node";
import type { Role, User } from "@/types";

/** Stands in for the SchoolSync API. Each test says how it should answer. */
export const server = setupServer();

export const API = "http://api.test/api";

/** Wraps data the way the real API does. */
export function ok(data: JsonBodyType, meta: JsonBodyType = null) {
  return HttpResponse.json({ success: true, message: "Success", data, meta, timestamp: "2026-01-01T00:00:00.000Z" });
}

export function fail(status: number, message: string) {
  return HttpResponse.json({ success: false, message, data: null, timestamp: "2026-01-01T00:00:00.000Z" }, { status });
}

export function makeUser(role: Role): User {
  return {
    id: `${role}-1`,
    firstName: "Ada",
    lastName: "Obi",
    email: `${role}@example.com`,
    role,
    status: "active",
    emailVerified: true,
    createdAt: "2026-01-01T00:00:00.000Z",
  };
}

export { http };
