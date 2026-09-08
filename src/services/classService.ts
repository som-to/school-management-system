import api, { toPaginated } from "@/lib/api";
import type { ApiResponse, ClassInput, ListParams, Paginated, SchoolClass } from "@/types";

export const classService = {
  async list(params: ListParams = {}): Promise<Paginated<SchoolClass>> {
    const { data } = await api.get<ApiResponse<SchoolClass[]>>("/classes", { params });
    return toPaginated(data);
  },

  /** Unpaginated convenience for dropdowns. */
  async all(): Promise<SchoolClass[]> {
    const { data } = await api.get<ApiResponse<SchoolClass[]>>("/classes", {
      params: { limit: 100 },
    });
    return data.data;
  },

  async get(id: string): Promise<SchoolClass> {
    const { data } = await api.get<ApiResponse<SchoolClass>>(`/classes/${id}`);
    return data.data;
  },

  async create(payload: ClassInput): Promise<SchoolClass> {
    const { data } = await api.post<ApiResponse<SchoolClass>>("/classes", payload);
    return data.data;
  },

  async update(id: string, payload: Partial<ClassInput>): Promise<SchoolClass> {
    const { data } = await api.put<ApiResponse<SchoolClass>>(`/classes/${id}`, payload);
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/classes/${id}`);
  },
};
