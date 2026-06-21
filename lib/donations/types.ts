export type DonationStatus = "pending" | "verified" | "rejected" | "dikirim" | "diterima"

export interface Donation {
  id: string
  foodName: string
  donor: string
  quantity: string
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
