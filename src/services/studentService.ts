import api, { toPaginated } from "@/lib/api";
import type {
  ApiResponse,
  ListParams,
  Paginated,
  Student,
  StudentInput,
  StudentStatistics,
} from "@/types";

export const studentService = {
  async list(params: ListParams = {}): Promise<Paginated<Student>> {
    const { data } = await api.get<ApiResponse<Student[]>>("/students", { params });
    return toPaginated(data);
  },

  async get(id: string): Promise<Student> {
    const { data } = await api.get<ApiResponse<Student>>(`/students/${id}`);
    return data.data;
  },

  async create(payload: StudentInput): Promise<Student> {
    const { data } = await api.post<ApiResponse<Student>>("/students", payload);
    return data.data;
  },

  async update(id: string, payload: Partial<StudentInput>): Promise<Student> {
    const { data } = await api.put<ApiResponse<Student>>(`/students/${id}`, payload);
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/students/${id}`);
  },

  async byClass(classId: string): Promise<Student[]> {
    const { data } = await api.get<ApiResponse<Student[]>>(`/students/class/${classId}`);
    return data.data;
  },

  async statistics(): Promise<StudentStatistics> {
    const { data } = await api.get<ApiResponse<StudentStatistics>>("/students/statistics");
    return data.data;
  },
};
