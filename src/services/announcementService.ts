import api, { toPaginated } from "@/lib/api";
import type {
  Announcement,
  AnnouncementInput,
  ApiResponse,
  ListParams,
  Paginated,
} from "@/types";

export const announcementService = {
  async list(params: ListParams = {}): Promise<Paginated<Announcement>> {
    const { data } = await api.get<ApiResponse<Announcement[]>>("/announcements", { params });
    return toPaginated(data);
  },

  async get(id: string): Promise<Announcement> {
    const { data } = await api.get<ApiResponse<Announcement>>(`/announcements/${id}`);
    return data.data;
  },

  async create(payload: AnnouncementInput & { status?: "draft" | "published" }): Promise<Announcement> {
    const { data } = await api.post<ApiResponse<Announcement>>("/announcements", payload);
    return data.data;
  },

  async update(id: string, payload: Partial<AnnouncementInput>): Promise<Announcement> {
    const { data } = await api.put<ApiResponse<Announcement>>(`/announcements/${id}`, payload);
    return data.data;
  },

  async publish(id: string): Promise<Announcement> {
    const { data } = await api.patch<ApiResponse<Announcement>>(`/announcements/${id}/publish`, {});
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/announcements/${id}`);
  },
};
