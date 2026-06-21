import { apiClient } from "./client"
import type { Donation } from "@/lib/donations/types"

type ApiResponse<T> = { success: boolean; data: T }

export interface DonationRequest {
  id: string
  donationId: string
  foodName: string
  donor: string
  quantity: string
  status: string
  requestDate: string
  expiryDate: string
  pickupTime: string
  reason?: string
  rejectionReason?: string
  image: string
}

export const recipientApi = {
  listDonations: (params?: { search?: string }) =>
    apiClient.get<ApiResponse<Donation[]>>("/recipient/donations", { params }),

  getDonation: (id: string) => apiClient.get<ApiResponse<Donation>>(`/recipient/donations/${id}`),

  createRequest: (body: { donationId: string; numberOfPeople: number; reason: string }) =>
    apiClient.post<ApiResponse<DonationRequest>>("/recipient/requests", body),

  listRequests: (params?: { status?: string }) =>
    apiClient.get<ApiResponse<DonationRequest[]>>("/recipient/requests", { params }),

  listDistributions: () => apiClient.get<ApiResponse<unknown[]>>("/recipient/distributions"),

  getDistribution: (id: string) =>
    apiClient.get<ApiResponse<unknown>>(`/recipient/distributions/${id}`),

  confirmDistribution: (id: string, body: { rating?: number; review?: string; photoUrl?: string }) =>
    apiClient.put<ApiResponse<unknown>>(`/recipient/distributions/${id}/confirm`, body),

  confirmByRequest: (requestId: string, body: { rating?: number; review?: string; photoUrl?: string }) =>
    apiClient.put<ApiResponse<unknown>>(`/recipient/requests/${requestId}/confirm`, body),
}
