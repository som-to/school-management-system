import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { tokenStore } from "@/lib/api";
import { renderApp } from "@/test/renderApp";
import { API, fail, http, makeUser, ok, server } from "@/test/server";

describe("login page", () => {
  it("asks for a valid email and a password before sending anything", async () => {
    const user = renderApp("/login");
    await user.type(screen.getByLabelText("Email address"), "not-an-email");
    await user.click(screen.getByRole("button", { name: "Login" }));
    expect(screen.getByText("Enter a valid email")).toBeInTheDocument();
    expect(screen.getByText("Password is required")).toBeInTheDocument();
  });

  it("shows the API's message when the login is refused", async () => {
    server.use(http.post(`${API}/auth/login`, () => fail(401, "Invalid email or password")));
    const user = renderApp("/login");
    await user.type(screen.getByLabelText("Email address"), "ada@example.com");
    await user.type(screen.getByLabelText("Password"), "wrong");
    await user.click(screen.getByRole("button", { name: "Login" }));
    expect(await screen.findByText("Invalid email or password")).toBeInTheDocument();
    expect(tokenStore.getAccess()).toBeNull();
  });

  it("opens the dashboard after a good login", async () => {
    server.use(
      http.post(`${API}/auth/login`, () =>
        ok({ accessToken: "access", refreshToken: "refresh", user: { ...makeUser("student") } }),
      ),
      http.get(`${API}/dashboard/stats`, () =>
        ok({ totalStudents: 0, totalTeachers: 0, activeClasses: 0, attendanceWeekly: [] }),
      ),
      http.get(`${API}/announcements`, () => ok([])),
    );
    const user = renderApp("/login");
    await user.type(screen.getByLabelText("Email address"), "ada@example.com");
    await user.type(screen.getByLabelText("Password"), "Correct-Horse-9");
    await user.click(screen.getByRole("button", { name: "Login" }));
    expect(await screen.findByText("Welcome back, Ada!")).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Dashboard Overview" })).toBeInTheDocument();
    expect(tokenStore.getAccess()).toBe("access");
  });
});

describe("sign-up page", () => {
  it("offers only the student and parent roles", () => {
    renderApp("/register");
    const options = within(screen.getByLabelText(/^Role/)).getAllByRole("option");
    expect(options.map((option) => option.textContent)).toEqual(["Select role", "Student", "Parent"]);
  });

  it("refuses a weak password, then sends the form once it is strong", async () => {
    let sent: unknown;
    server.use(
      http.post(`${API}/auth/register`, async ({ request }) => {
        sent = await request.json();
        return ok({ ...makeUser("parent") });
      }),
    );
    const user = renderApp("/register");
    await user.type(screen.getByLabelText(/^First Name/), "Ada");
    await user.type(screen.getByLabelText(/^Last Name/), "Obi");
    await user.type(screen.getByLabelText(/^Email address/), "ada@example.com");
    await user.selectOptions(screen.getByLabelText(/^Role/), "parent");
    await user.type(screen.getByLabelText(/^Password/), "abc");
    await user.click(screen.getByRole("button", { name: "Create Account" }));
    expect(screen.getByText("Choose a stronger password")).toBeInTheDocument();
    expect(sent).toBeUndefined();

    await user.type(screen.getByLabelText(/^Password/), "DEF-123");
    await user.click(screen.getByRole("button", { name: "Create Account" }));
    expect(await screen.findByText("Almost there!")).toBeInTheDocument();
    expect(sent).toEqual({
      firstName: "Ada",
      lastName: "Obi",
      email: "ada@example.com",
      password: "abcDEF-123",
      role: "parent",
    });
  });
});
