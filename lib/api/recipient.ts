import { apiClient } from "./client"
import type { Donation } from "@/lib/donations/types"
import type { DeliveryMethod, DeliveryStatus } from "@/lib/donations/delivery"

type ApiResponse<T> = { success: boolean; data: T }

export interface DonationRequest {
  id: string
  donationId: string
  foodName: string
  donor: string
  donorPhone?: string
  donorAddress?: string
  quantity: string
  quantityUnit?: string
  portionsTotal?: number
  portionsRemaining?: number
  /** Porsi yang diminta penerima pada permohonan ini */
  portionsRequested: number
  /** Bukti penyaluran dari penerima */
  peopleServed?: number
  proofPhotoUrl?: string
  proofStatus?: "pending" | "valid" | "invalid"
  proofNote?: string
  proofReviewedDate?: string
  /** Rekam jejak penerima (hanya dikirim untuk admin) */
  recipientHistory?: {
    total: number
    accepted: number
    completed: number
    proofValid: number
    proofInvalid: number
  }
  status: string
  requestDate: string
  reviewedDate?: string
  handedOverDate?: string
  completedDate?: string
  expiryDate: string
  pickupTime: string
  reason?: string
  numberOfPeople?: number
  rejectionReason?: string
  image: string
  deliveryMethod: DeliveryMethod
  deliveryStatus: DeliveryStatus
  deliveryAddress?: string
  deliveryNotes?: string
  recipientId?: string
  recipientName?: string
  recipientPhone?: string
}

export const recipientApi = {
  listDonations: (params?: { search?: string }) =>
    apiClient.get<ApiResponse<Donation[]>>("/recipient/donations", { params }),

  getDonation: (id: string) => apiClient.get<ApiResponse<Donation>>(`/recipient/donations/${id}`),

  createRequest: (body: {
    donationId: string
    numberOfPeople: number
    portionsRequested: number
    reason: string
    deliveryMethod: DeliveryMethod
    deliveryAddress?: string
    deliveryNotes?: string
  }) => apiClient.post<ApiResponse<DonationRequest>>("/recipient/requests", body),

  listRequests: (params?: { status?: string; deliveryStatus?: string }) =>
    apiClient.get<ApiResponse<DonationRequest[]>>("/recipient/requests", { params }),

  listDistributions: () => apiClient.get<ApiResponse<unknown[]>>("/recipient/distributions"),

  getDistribution: (id: string) =>
    apiClient.get<ApiResponse<unknown>>(`/recipient/distributions/${id}`),

  confirmDistribution: (
    id: string,
    body: { rating?: number; review?: string; photoUrl: string; peopleServed: number },
  ) =>
    apiClient.put<ApiResponse<unknown>>(`/recipient/distributions/${id}/confirm`, body),

  confirmByRequest: (
    requestId: string,
    body: { rating?: number; review?: string; photoUrl: string; peopleServed: number },
  ) =>
    apiClient.put<ApiResponse<unknown>>(`/recipient/requests/${requestId}/confirm`, body),
}
