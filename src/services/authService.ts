import api, { tokenStore } from "@/lib/api";
import type {
  ApiResponse,
  AuthTokens,
  ChangePasswordPayload,
  LoginPayload,
  LoginResult,
  RegisterPayload,
  User,
} from "@/types";

export const authService = {
  async login(payload: LoginPayload): Promise<LoginResult> {
    const { data } = await api.post<ApiResponse<LoginResult>>("/auth/login", payload);
    tokenStore.setTokens({ accessToken: data.data.accessToken, refreshToken: data.data.refreshToken });
    tokenStore.setUser(data.data.user);
    return data.data;
  },

  async register(payload: RegisterPayload): Promise<User> {
    const { data } = await api.post<ApiResponse<User>>("/auth/register", payload);
    return data.data;
  },

  async logout(): Promise<void> {
    try {
      await api.post("/auth/logout", { refreshToken: tokenStore.getRefresh() });
    } finally {
      tokenStore.clear();
    }
  },

  async refresh(): Promise<AuthTokens> {
    const { data } = await api.post<ApiResponse<AuthTokens>>("/auth/refresh-token", {
      refreshToken: tokenStore.getRefresh(),
    });
    tokenStore.setTokens(data.data);
    return data.data;
  },

  async profile(): Promise<User> {
    const { data } = await api.get<ApiResponse<User>>("/auth/profile");
    tokenStore.setUser(data.data);
    return data.data;
  },

  async updateProfile(payload: Partial<User>): Promise<User> {
    const { data } = await api.patch<ApiResponse<User>>("/auth/profile", payload);
    tokenStore.setUser(data.data);
    return data.data;
  },

  async changePassword(payload: ChangePasswordPayload): Promise<void> {
    const { data } = await api.post<ApiResponse<AuthTokens | null>>("/auth/change-password", payload);
    // The API logs every device out and gives this one new tokens. An older API sends none.
    if (data.data) tokenStore.setTokens(data.data);
  },

  async forgotPassword(email: string): Promise<void> {
    await api.post("/auth/forgot-password", { email });
  },

  async resetPassword(token: string, password: string): Promise<void> {
    await api.post("/auth/reset-password", { token, password });
  },

  async verifyEmail(token: string): Promise<void> {
    await api.post("/auth/verify-email", { token });
  },
};
