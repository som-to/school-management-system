import api, { toPaginated } from "@/lib/api";
import type {
  ApiResponse,
  AttendanceRecord,
  AttendanceSummary,
  BulkAttendancePayload,
  ListParams,
  MarkAttendanceItem,
  Paginated,
} from "@/types";

export const attendanceService = {
  async markSingle(
    classId: string,
    date: string,
    record: MarkAttendanceItem,
  ): Promise<AttendanceRecord> {
    const { data } = await api.post<ApiResponse<AttendanceRecord>>("/attendance", {
      classId,
      date,
      ...record,
    });
    return data.data;
  },

  async bulkMark(payload: BulkAttendancePayload): Promise<{ count: number }> {
    const { data } = await api.post<ApiResponse<{ count: number }>>("/attendance/bulk", payload);
    return data.data;
  },

  async studentHistory(studentId: string, params: ListParams = {}): Promise<Paginated<AttendanceRecord>> {
    const { data } = await api.get<ApiResponse<AttendanceRecord[]>>(
      `/attendance/student/${studentId}`,
      { params },
    );
    return toPaginated(data);
  },

  async classAttendance(classId: string, date: string): Promise<AttendanceRecord[]> {
    const { data } = await api.get<ApiResponse<AttendanceRecord[]>>(
      `/attendance/class/${classId}`,
      { params: { date } },
    );
    return data.data;
  },

  async summary(studentId: string, params: ListParams = {}): Promise<AttendanceSummary> {
    const { data } = await api.get<ApiResponse<AttendanceSummary>>(
      `/attendance/summary/${studentId}`,
      { params },
    );
    return data.data;
  },

  async history(params: ListParams = {}): Promise<Paginated<AttendanceRecord>> {
    const { data } = await api.get<ApiResponse<AttendanceRecord[]>>("/attendance", { params });
    return toPaginated(data);
  },
};
