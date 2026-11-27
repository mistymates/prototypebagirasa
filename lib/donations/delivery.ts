export type DeliveryMethod = "pickup" | "delivery"

export type DeliveryStatus =
  | "awaiting_admin"
  | "awaiting_donor"
  | "ready_for_pickup"
  | "picked_up"
  | "in_transit"
  | "delivered"
  | "completed"
  | "rejected"

export const DELIVERY_METHOD_INFO: Record<DeliveryMethod, { label: string; short: string; className: string }> = {
  pickup: {
    label: "Ambil Sendiri (Self-Pickup)",
    short: "Ambil Sendiri",
    className: "bg-purple-100 text-purple-800",
  },
  delivery: {
    label: "Dikirim oleh Donatur (Delivery)",
    short: "Dikirim Donatur",
    className: "bg-sky-100 text-sky-800",
  },
}

export const DELIVERY_STATUS_INFO: Record<DeliveryStatus, { label: string; className: string }> = {
  awaiting_admin: { label: "Menunggu Verifikasi Admin", className: "bg-amber-100 text-amber-800" },
  awaiting_donor: { label: "Disetujui • Menunggu Donatur", className: "bg-blue-100 text-blue-800" },
  ready_for_pickup: { label: "Siap Diambil", className: "bg-indigo-100 text-indigo-800" },
  picked_up: { label: "Sudah Diambil", className: "bg-teal-100 text-teal-800" },
  in_transit: { label: "Sedang Dikirim", className: "bg-blue-100 text-blue-800" },
  delivered: { label: "Sudah Dikirim", className: "bg-teal-100 text-teal-800" },
  completed: { label: "Selesai Diterima", className: "bg-green-100 text-green-800" },
  rejected: { label: "Ditolak", className: "bg-red-100 text-red-800" },
}

/** Donatur sudah menyerahkan donasi → penerima bisa konfirmasi */
export const HANDED_OVER_STATUSES: DeliveryStatus[] = ["picked_up", "delivered"]

export function getMethodInfo(method?: string) {
  return DELIVERY_METHOD_INFO[(method as DeliveryMethod) ?? "pickup"] ?? DELIVERY_METHOD_INFO.pickup
}

export function getDeliveryStatusInfo(status?: string) {
  return (
    DELIVERY_STATUS_INFO[status as DeliveryStatus] ?? {
      label: status ?? "—",
      className: "bg-gray-100 text-gray-800",
    }
  )
}

/** Tahapan alur per metode — dipakai untuk stepper */
export function getDeliverySteps(method?: string): { key: DeliveryStatus; label: string }[] {
  if (method === "delivery") {
    return [
      { key: "awaiting_admin", label: "Verifikasi" },
      { key: "awaiting_donor", label: "Disetujui" },
      { key: "in_transit", label: "Dikirim" },
      { key: "delivered", label: "Sampai" },
      { key: "completed", label: "Selesai" },
    ]
  }
  return [
    { key: "awaiting_admin", label: "Verifikasi" },
    { key: "awaiting_donor", label: "Disetujui" },
    { key: "ready_for_pickup", label: "Siap Diambil" },
    { key: "picked_up", label: "Diambil" },
    { key: "completed", label: "Selesai" },
  ]
}
