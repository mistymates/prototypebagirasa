import type { Donation, DonationStatus } from "./types"

export const STORAGE_KEY = "bagirasa_donations"
export const DONATIONS_CHANGE_EVENT = "bagirasa:donations-changed"

function notifyChange() {
  if (typeof window === "undefined") return
  window.dispatchEvent(new CustomEvent(DONATIONS_CHANGE_EVENT))
}

function readRaw(): Donation[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as Donation[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeRaw(donations: Donation[]) {
  if (typeof window === "undefined") return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(donations))
  notifyChange()
}

export function getDonations(): Donation[] {
  return readRaw()
}

export function getDonationById(id: string): Donation | undefined {
  return getDonations().find((d) => d.id === id)
}

export function getDonationsByStatus(status: DonationStatus): Donation[] {
  return getDonations().filter((d) => d.status === status)
}

export function getVerifiedDonations(): Donation[] {
  return getDonationsByStatus("verified")
}

export function getPendingDonations(): Donation[] {
  return getDonationsByStatus("pending")
}

export function addDonation(
  input: Omit<Donation, "id" | "submittedDate" | "status"> & { status?: DonationStatus },
): Donation {
  const now = new Date()
  const donation: Donation = {
    ...input,
    id: `don-${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    submittedDate: formatDateTime(now),
    status: input.status ?? "pending",
    recipient: input.recipient ?? "Menunggu verifikasi",
    distance: input.distance ?? "—",
    rating: input.rating ?? 4.5,
    reviews: input.reviews ?? 0,
  }
  const donations = readRaw()
  donations.unshift(donation)
  writeRaw(donations)
  return donation
}

export function updateDonationStatus(
  id: string,
  status: DonationStatus,
  extra?: Partial<Pick<Donation, "verifiedDate" | "rejectedDate" | "rejectionReason" | "recipient">>,
): Donation | null {
  const donations = readRaw()
  const index = donations.findIndex((d) => d.id === id)
  if (index === -1) return null

  const now = formatDateTime(new Date())
  const updated: Donation = {
    ...donations[index],
    ...extra,
    status,
    ...(status === "verified" ? { verifiedDate: extra?.verifiedDate ?? now } : {}),
    ...(status === "rejected"
      ? {
          rejectedDate: extra?.rejectedDate ?? now,
          rejectionReason: extra?.rejectionReason ?? "Tidak memenuhi kriteria kelayakan",
        }
      : {}),
    ...(status === "verified" ? { recipient: extra?.recipient ?? "Belum ada penerima" } : {}),
  }

  donations[index] = updated
  writeRaw(donations)
  return updated
}

export function deleteDonation(id: string): boolean {
  const donations = readRaw()
  const next = donations.filter((d) => d.id !== id)
  if (next.length === donations.length) return false
  writeRaw(next)
  return true
}

export function formatDateTime(date: Date): string {
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function formatDisplayDate(isoOrLabel: string): string {
  if (!isoOrLabel.includes("-") || isoOrLabel.length < 8) return isoOrLabel
  const d = new Date(isoOrLabel)
  if (Number.isNaN(d.getTime())) return isoOrLabel
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
}

export function countByStatus(status: DonationStatus): number {
  return getDonationsByStatus(status).length
}
