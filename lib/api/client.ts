import axios from "axios"

const baseURL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api"

export const apiClient = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
  timeout: 30000,
})

apiClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("bagirasa_token")
    const isDevToken = token === "dev-token"

    if (token && !isDevToken) {
      config.headers.Authorization = `Bearer ${token}`
    }

    if (isDevToken || (!token && process.env.NEXT_PUBLIC_DEV_AUTH_BYPASS === "true")) {
      config.headers["X-Dev-User-Id"] =
        localStorage.getItem("bagirasa_dev_user_id") ||
        process.env.NEXT_PUBLIC_DEV_USER_ID ||
        "00000000-0000-0000-0000-000000000001"
      config.headers["X-Dev-Role"] =
        localStorage.getItem("bagirasa_dev_role") ||
        process.env.NEXT_PUBLIC_DEV_ROLE ||
        "admin"
    }
  }
  return config
})

apiClient.interceptors.response.use(
  (res) => res,
  (error) => {
    const message =
      error.response?.data?.message || error.message || "Terjadi kesalahan pada server"
    return Promise.reject(new Error(message))
  },
)

export function setDevAuth(role: "donor" | "recipient" | "admin", userId?: string) {
  if (typeof window === "undefined") return
  localStorage.setItem("bagirasa_dev_role", role)
  if (userId) localStorage.setItem("bagirasa_dev_user_id", userId)
}

export const DEV_USER_IDS = {
  admin: "00000000-0000-0000-0000-000000000001",
  donor: "00000000-0000-0000-0000-000000000002",
  recipient: "00000000-0000-0000-0000-000000000003",
}
