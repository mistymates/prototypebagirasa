import { apiClient } from "./client"
import type { Donation } from "@/lib/donations/types"
import type { DonationRequest } from "./recipient"

type ApiResponse<T> = { success: boolean; data: T }

export type DonorDeliveryAction = "ready_for_pickup" | "picked_up" | "in_transit" | "delivered"

export const donorApi = {
  listRequests: (params?: { deliveryStatus?: string }) =>
    apiClient.get<ApiResponse<DonationRequest[]>>("/donor/requests", { params }),

  updateRequestDelivery: (id: string, body: { deliveryStatus: DonorDeliveryAction; deliveryNotes?: string }) =>
    apiClient.patch<ApiResponse<DonationRequest>>(`/donor/requests/${id}/delivery`, body),

  listDonations: (params?: { status?: string; search?: string }) =>
    apiClient.get<ApiResponse<Donation[]>>("/donor/donations", { params }),

  createDonation: (body: Record<string, unknown>) =>
    apiClient.post<ApiResponse<Donation>>("/donor/donations", body),

  getDonation: (id: string) =>
    apiClient.get<ApiResponse<Donation & { tracking?: unknown[] }>>(`/donor/donations/${id}`),

  deleteDonation: (id: string) => apiClient.delete(`/donor/donations/${id}`),
}
