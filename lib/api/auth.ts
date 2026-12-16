import { apiClient } from "./client"
import type { UserProfile } from "@/lib/supabase/client"

type ApiResponse<T> = { success: boolean; data: T }

export const authApi = {
  loginWithUsername: (body: { username: string; password: string }) =>
    apiClient.post<ApiResponse<{ accessToken: string; refreshToken: string }>>("/auth/login-username", body),

  register: (body: {
    email: string
    username: string
    password: string
    fullName: string
    phone: string
    address: string
    role: string
  }) => apiClient.post<ApiResponse<{ userId: string; profile: UserProfile }>>("/auth/register", body),

  getMe: () => apiClient.get<ApiResponse<UserProfile>>("/auth/me"),
  syncProfile: (body: {
    role?: string
    fullName: string
    phone?: string
    address?: string
    email?: string
  }) => apiClient.post<ApiResponse<UserProfile>>("/auth/sync-profile", body),
  completeProfile: (body: {
    role: string
    username: string
    fullName: string
    phone: string
    address: string
  }) => apiClient.post<ApiResponse<UserProfile>>("/auth/complete-profile", body),
  updateMe: (body: Partial<{ fullName: string; username: string; phone: string; address: string; city: string; province: string }>) =>
    apiClient.patch<ApiResponse<UserProfile>>("/auth/me", body),
}
