import api, { toPaginated } from "@/lib/api";
import type { ApiResponse, ListParams, Paginated, Teacher, TeacherInput } from "@/types";

export const teacherService = {
  async list(params: ListParams = {}): Promise<Paginated<Teacher>> {
    const { data } = await api.get<ApiResponse<Teacher[]>>("/teachers", { params });
    return toPaginated(data);
  },

  async get(id: string): Promise<Teacher> {
    const { data } = await api.get<ApiResponse<Teacher>>(`/teachers/${id}`);
    return data.data;
  },

  async create(payload: TeacherInput): Promise<Teacher> {
    const { data } = await api.post<ApiResponse<Teacher>>("/teachers", payload);
    return data.data;
  },

  async update(id: string, payload: Partial<TeacherInput>): Promise<Teacher> {
    const { data } = await api.put<ApiResponse<Teacher>>(`/teachers/${id}`, payload);
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/teachers/${id}`);
  },
};
