import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import type { ApiResponse, AuthTokens, PaginationMeta, Paginated } from "@/types";

const ACCESS_KEY = "ss_access_token";
const REFRESH_KEY = "ss_refresh_token";
const USER_KEY = "ss_user";

/** Thin wrapper around localStorage for auth credentials. */
export const tokenStore = {
  getAccess: () => localStorage.getItem(ACCESS_KEY),
  getRefresh: () => localStorage.getItem(REFRESH_KEY),
  setTokens: (t: AuthTokens) => {
    localStorage.setItem(ACCESS_KEY, t.accessToken);
    localStorage.setItem(REFRESH_KEY, t.refreshToken);
  },
  getUser: <T>(): T | null => {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as T) : null;
  },
  setUser: (user: unknown) => localStorage.setItem(USER_KEY, JSON.stringify(user)),
  clear: () => {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
  },
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000/api",
  headers: { "Content-Type": "application/json" },
  // The free API host sleeps when idle and can take about 45 seconds to wake up.
  timeout: 90000,
});

// ---- Request: attach bearer token --------------------------------------------
api.interceptors.request.use((config) => {
  const token = tokenStore.getAccess();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ---- Response: transparent 401 refresh ---------------------------------------
let isRefreshing = false;
let pendingQueue: {
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}[] = [];

function flushQueue(error: unknown, token: string | null) {
  pendingQueue.forEach((p) => (error || !token ? p.reject(error) : p.resolve(token)));
  pendingQueue = [];
}

function handleAuthFailure() {
  tokenStore.clear();
  if (window.location.pathname !== "/login") {
    window.location.href = "/login?session=expired";
  }
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;

    const status = error.response?.status;
    const url = original?.url ?? "";
    const isAuthRoute = url.includes("/auth/login") || url.includes("/auth/refresh-token");

    if (status !== 401 || !original || original._retry || isAuthRoute) {
      return Promise.reject(error);
    }

    const refreshToken = tokenStore.getRefresh();
    if (!refreshToken) {
      handleAuthFailure();
      return Promise.reject(error);
    }

    // A refresh is already in flight — queue this request until it resolves.
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pendingQueue.push({
          resolve: (token) => {
            original.headers.Authorization = `Bearer ${token}`;
            resolve(api(original));
          },
          reject,
        });
      });
    }

    original._retry = true;
    isRefreshing = true;

    try {
      const { data } = await axios.post<ApiResponse<AuthTokens>>(
        `${api.defaults.baseURL}/auth/refresh-token`,
        { refreshToken },
        { headers: { "Content-Type": "application/json" } },
      );
      const tokens = data.data;
      tokenStore.setTokens(tokens);
      flushQueue(null, tokens.accessToken);
      original.headers.Authorization = `Bearer ${tokens.accessToken}`;
      return api(original);
    } catch (refreshError) {
      flushQueue(refreshError, null);
      handleAuthFailure();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);

/** Extract a human-readable message from an API/Axios error. */
export function apiMessage(error: unknown, fallback = "Something went wrong. Please try again."): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiResponse<unknown> | undefined;
    if (data?.message) return data.message;
    if (error.code === "ERR_NETWORK") return "Cannot reach the server. Is the API running on localhost:3000?";
    return error.message || fallback;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}

/** Normalise a paginated list envelope into { items, meta }. */
export function toPaginated<T>(res: ApiResponse<T[]>): Paginated<T> {
  const meta = (res.meta as PaginationMeta | undefined) ?? {
    page: 1,
    limit: res.data.length,
    total: res.data.length,
    totalPages: 1,
  };
  return { items: res.data, meta };
}

export default api;
