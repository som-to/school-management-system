import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "@/App";
import { tokenStore } from "@/lib/api";
import type { Role } from "@/types";
import { API, http, makeUser, ok, server } from "./server";

/** Opens the whole app at a page, logged in with the given role or logged out. */
export function renderApp(path: string, role?: Role) {
  if (role) {
    const user = makeUser(role);
    tokenStore.setTokens({ accessToken: "access", refreshToken: "refresh" });
    tokenStore.setUser(user);
    server.use(http.get(`${API}/auth/profile`, () => ok({ ...user })));
  }
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
  return userEvent.setup();
}
