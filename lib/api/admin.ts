import { apiClient } from "./client"
import type { Donation } from "@/lib/donations/types"
import type { DonationRequest } from "./recipient"

type ApiResponse<T> = { success: boolean; data: T }

export const adminApi = {
  listRequests: (params?: { status?: string; deliveryStatus?: string }) =>
    apiClient.get<ApiResponse<DonationRequest[]>>("/admin/requests", { params }),

  reviewRequest: (id: string, body: { approved: boolean; rejectionReason?: string }) =>
    apiClient.patch<ApiResponse<DonationRequest>>(`/admin/requests/${id}`, body),

  reviewProof: (id: string, body: { valid: boolean; note?: string }) =>
    apiClient.patch<ApiResponse<DonationRequest>>(`/admin/requests/${id}/proof`, body),

  getDashboard: () =>
    apiClient.get<
      ApiResponse<{
        summary: Record<string, number>
        chartData: { name: string; donations: number; verified?: number }[]
        pendingVerifications: Donation[]
      }>
    >("/admin/dashboard"),

  listDonations: (params?: { status?: string; search?: string }) =>
    apiClient.get<ApiResponse<Donation[]>>("/admin/donations", { params }),

  verifyDonation: (id: string, body: { approved: boolean; rejectionReason?: string }) =>
    apiClient.put<ApiResponse<Donation>>(`/admin/donations/${id}/verify`, body),

  listDistributions: (params?: { status?: string }) =>
    apiClient.get<ApiResponse<unknown[]>>("/admin/distributions", { params }),

  createDistribution: (body: {
    donationId: string
    driverId?: string
    pickupScheduledAt?: string
    requestId?: string
  }) => apiClient.post<ApiResponse<unknown>>("/admin/distributions", body),

  updateDistribution: (
    id: string,
    body: { status?: string; driverId?: string; pickupScheduledAt?: string },
  ) => apiClient.put<ApiResponse<unknown>>(`/admin/distributions/${id}`, body),

  syncDistances: () =>
    apiClient.post<ApiResponse<{ synced: number; total: number }>>("/admin/distributions/sync-distances"),

  getReports: () => apiClient.get<ApiResponse<unknown>>("/admin/reports"),

  geocodeDonations: () =>
    apiClient.post<ApiResponse<{ geocoded: number; total: number }>>("/admin/donations/geocode"),

  listUsers: (params?: { search?: string; role?: string }) =>
    apiClient.get<
      ApiResponse<
        {
          id: string
          name: string
          email: string
          phone: string
          role: string
          status: string
          joinDate: string
          donations: number
          requestsAccepted: number
        }[]
      >
    >("/admin/users", { params }),

  updateUserStatus: (id: string, status: "active" | "suspended") =>
    apiClient.patch<ApiResponse<unknown>>(`/admin/users/${id}`, { status }),
}
