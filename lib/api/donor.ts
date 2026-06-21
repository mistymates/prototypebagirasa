import { apiClient } from "./client"
import type { Donation } from "@/lib/donations/types"

type ApiResponse<T> = { success: boolean; data: T }

export const donorApi = {
  listDonations: (params?: { status?: string; search?: string }) =>
    apiClient.get<ApiResponse<Donation[]>>("/donor/donations", { params }),

  createDonation: (body: Record<string, unknown>) =>
    apiClient.post<ApiResponse<Donation>>("/donor/donations", body),

  getDonation: (id: string) =>
    apiClient.get<ApiResponse<Donation & { tracking?: unknown[] }>>(`/donor/donations/${id}`),

  deleteDonation: (id: string) => apiClient.delete(`/donor/donations/${id}`),
}
