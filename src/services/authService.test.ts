import { describe, expect, it } from "vitest";
import { tokenStore } from "@/lib/api";
import { API, http, ok, server } from "@/test/server";
import { authService } from "./authService";

describe("changing the password", () => {
  const change = () => authService.changePassword({ currentPassword: "Old-Pass-1", newPassword: "New-Pass-1" });

  it("saves the new tokens, so this device stays logged in", async () => {
    tokenStore.setTokens({ accessToken: "old", refreshToken: "old-refresh" });
    server.use(http.post(`${API}/auth/change-password`, () => ok({ accessToken: "new", refreshToken: "new-refresh" })));
    await change();
    expect([tokenStore.getAccess(), tokenStore.getRefresh()]).toEqual(["new", "new-refresh"]);
  });

  it("keeps the old tokens when the API sends none", async () => {
    tokenStore.setTokens({ accessToken: "old", refreshToken: "old-refresh" });
    server.use(http.post(`${API}/auth/change-password`, () => ok(null)));
    await change();
    expect([tokenStore.getAccess(), tokenStore.getRefresh()]).toEqual(["old", "old-refresh"]);
  });
});
