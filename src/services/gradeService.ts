import api, { toPaginated } from "@/lib/api";
import type { ApiResponse, GpaResult, Grade, GradeInput, ListParams, Paginated } from "@/types";

export const gradeService = {
  async add(payload: GradeInput): Promise<Grade> {
    const { data } = await api.post<ApiResponse<Grade>>("/grades", payload);
    return data.data;
  },

  async studentGrades(studentId: string, params: ListParams = {}): Promise<Paginated<Grade>> {
    const { data } = await api.get<ApiResponse<Grade[]>>(`/grades/student/${studentId}`, { params });
    return toPaginated(data);
  },

  async examGrades(examType: string, params: ListParams = {}): Promise<Paginated<Grade>> {
    const { data } = await api.get<ApiResponse<Grade[]>>(`/grades/exam/${encodeURIComponent(examType)}`, {
      params,
    });
    return toPaginated(data);
  },

  async gpa(studentId: string): Promise<GpaResult> {
    const { data } = await api.get<ApiResponse<GpaResult>>(`/grades/gpa/${studentId}`);
    return data.data;
  },

  async update(id: string, payload: Partial<GradeInput>): Promise<Grade> {
    const { data } = await api.put<ApiResponse<Grade>>(`/grades/${id}`, payload);
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/grades/${id}`);
  },
};
