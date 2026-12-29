import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderApp } from "@/test/renderApp";
import type { Role } from "@/types";

const PAGES = ["/students", "/students/1", "/teachers", "/classes", "/attendance", "/fees"];

// Pages each role is kept out of, and the menu each role sees.
const BLOCKED: [Role, string[]][] = [
  ["teacher", ["/teachers", "/fees"]],
  ["student", PAGES.filter((page) => page !== "/fees")],
  ["parent", PAGES.filter((page) => page !== "/fees")],
];
const FAMILY_MENU = ["Dashboard", "Grades", "Fees", "Announcements", "Settings"];
const MENU: [Role, string[]][] = [
  [
    "admin",
    ["Dashboard", "Students", "Teachers", "Classes", "Attendance", "Grades", "Fees", "Announcements", "Settings"],
  ],
  ["teacher", ["Dashboard", "Students", "Classes", "Attendance", "Grades", "Announcements", "Settings"]],
  ["student", FAMILY_MENU],
  ["parent", FAMILY_MENU],
];

describe("page access", () => {
  it.each(["/dashboard", "/grades", "/settings", ...PAGES])("sends logged-out visitors from %s to login", async (page) => {
    renderApp(page);
    expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
  });

  it.each(BLOCKED.flatMap(([role, pages]) => pages.map((page) => [role, page] as const)))(
    "shows a %s \"Access denied\" on %s",
    async (role, page) => {
      renderApp(page, role);
      expect(await screen.findByRole("heading", { name: "Access denied" })).toBeInTheDocument();
    },
  );

  it.each(MENU)("shows a %s the right menu", async (role, labels) => {
    renderApp("/settings", role);
    const menu = (await screen.findAllByRole("navigation"))[0];
    const links = within(menu).getAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual(labels);
  });
});
