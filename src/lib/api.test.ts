import { beforeEach, describe, expect, it } from "vitest";
import { API, fail, http, ok, server } from "@/test/server";
import api, { apiMessage, tokenStore } from "./api";

/** An API that only accepts the token "new", like a real one after the old token expires. */
function expireOldToken() {
  server.use(
    http.get(`${API}/classes`, ({ request }) =>
      request.headers.get("Authorization") === "Bearer new" ? ok(["JSS 1"]) : fail(401, "Invalid or expired access token"),
    ),
  );
}

describe("when the login token has expired", () => {
  beforeEach(() => {
    // Already on the login page, so the app has no redirect to make.
    window.history.pushState({}, "", "/login");
    tokenStore.setTokens({ accessToken: "old", refreshToken: "refresh" });
  });

  it("gets a new token once and repeats every waiting request", async () => {
    let refreshes = 0;
    expireOldToken();
    server.use(
      http.post(`${API}/auth/refresh-token`, async ({ request }) => {
        refreshes++;
        expect(await request.json()).toEqual({ refreshToken: "refresh" });
        return ok({ accessToken: "new", refreshToken: "new-refresh" });
      }),
    );

    const replies = await Promise.all([api.get("/classes"), api.get("/classes"), api.get("/classes")]);

    expect(replies.map((reply) => reply.data.data)).toEqual([["JSS 1"], ["JSS 1"], ["JSS 1"]]);
    expect(refreshes).toBe(1);
    expect([tokenStore.getAccess(), tokenStore.getRefresh()]).toEqual(["new", "new-refresh"]);
  });

  it("logs the user out when the new token is refused", async () => {
    expireOldToken();
    server.use(http.post(`${API}/auth/refresh-token`, () => fail(401, "Refresh token has been revoked")));

    await expect(api.get("/classes")).rejects.toThrow();
    expect(tokenStore.getAccess()).toBeNull();
    expect(tokenStore.getRefresh()).toBeNull();
  });

  it("does not try to refresh after a wrong password", async () => {
    server.use(http.post(`${API}/auth/login`, () => fail(401, "Invalid email or password")));
    const error = await api.post("/auth/login", {}).catch((e) => e);
    expect(apiMessage(error)).toBe("Invalid email or password");
    expect(tokenStore.getAccess()).toBe("old");
  });
});
