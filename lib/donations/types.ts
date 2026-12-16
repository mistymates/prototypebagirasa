export type DonationStatus = "pending" | "verified" | "rejected" | "dikirim" | "diterima"

export interface Donation {
  id: string
  foodName: string
  donor: string
  quantity: string
  quantityUnit?: string
  /** Jumlah porsi awal dan sisa yang belum dialokasikan ke penerima */
  portionsTotal?: number
  portionsRemaining?: number
  category: string
  description?: string
  expiryDate: string
  expiryTime?: string
  location: string
  city?: string
  submittedDate: string
  verifiedDate?: string
  rejectedDate?: string
  rejectionReason?: string
  image: string
  status: DonationStatus
  notes?: string
  contactPerson?: string
  phone?: string
  recipient?: string
  distance?: string
  latitude?: number
  longitude?: number
  rating?: number
  reviews?: number
  donorId?: string
  recipientId?: string
}

export const CATEGORY_LABELS: Record<string, string> = {
  cooked: "Makanan Masak",
  raw: "Makanan Mentah",
  packaged: "Makanan Kemasan",
  frozen: "Makanan Beku",
}

/** "Sisa 17 dari 20 porsi" jika sebagian sudah dialokasikan, selain itu jumlah aslinya */
export function portionLabel(d: Pick<Donation, "quantity" | "quantityUnit" | "portionsTotal" | "portionsRemaining">) {
  if (d.portionsRemaining == null || d.portionsTotal == null) return d.quantity
  const unit = d.quantityUnit || "porsi"
  if (d.portionsRemaining <= 0) return `Habis (${d.portionsTotal} ${unit})`
  if (d.portionsRemaining < d.portionsTotal) return `Sisa ${d.portionsRemaining} dari ${d.portionsTotal} ${unit}`
  return `${d.portionsTotal} ${unit}`
}
