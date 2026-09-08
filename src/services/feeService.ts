import api, { toPaginated } from "@/lib/api";
import type {
  ApiResponse,
  Fee,
  FeeInput,
  FeeSummary,
  ListParams,
  Paginated,
  Payment,
  RecordPaymentPayload,
} from "@/types";

export const feeService = {
  async list(params: ListParams = {}): Promise<Paginated<Fee>> {
    const { data } = await api.get<ApiResponse<Fee[]>>("/fees", { params });
    return toPaginated(data);
  },

  async get(id: string): Promise<Fee> {
    const { data } = await api.get<ApiResponse<Fee>>(`/fees/${id}`);
    return data.data;
  },

  async create(payload: FeeInput): Promise<Fee> {
    const { data } = await api.post<ApiResponse<Fee>>("/fees", payload);
    return data.data;
  },

  async recordPayment(feeId: string, payload: RecordPaymentPayload): Promise<Payment> {
    const { data } = await api.post<ApiResponse<Payment>>(`/fees/${feeId}/pay`, payload);
    return data.data;
  },

  async studentFees(studentId: string, params: ListParams = {}): Promise<Paginated<Fee>> {
    const { data } = await api.get<ApiResponse<Fee[]>>(`/fees/student/${studentId}`, { params });
    return toPaginated(data);
  },

  async overdue(params: ListParams = {}): Promise<Paginated<Fee>> {
    const { data } = await api.get<ApiResponse<Fee[]>>("/fees/overdue", { params });
    return toPaginated(data);
  },

  async summary(params: ListParams = {}): Promise<FeeSummary> {
    const { data } = await api.get<ApiResponse<FeeSummary>>("/fees/summary", { params });
    return data.data;
  },
};
