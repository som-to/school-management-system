import api from "@/lib/api";
import type { ApiResponse, DashboardStats } from "@/types";

export const dashboardService = {
  async overview(): Promise<DashboardStats> {
    const { data } = await api.get<ApiResponse<DashboardStats>>("/dashboard/stats");
    return data.data;
  },
};
