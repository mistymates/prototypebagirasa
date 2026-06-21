/** Map DB snake_case row → frontend camelCase Donation shape */

function formatIdLocale(dateStr) {
  if (!dateStr) return undefined
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return dateStr
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function mapDonation(row, donorProfile, recipientProfile) {
  const donorName =
    donorProfile?.full_name || row.contact_person || "Donatur"

  return {
    id: row.id,
    foodName: row.food_name,
    donor: donorName,
    quantity: row.quantity,
    category: row.category,
    description: row.description ?? undefined,
    expiryDate: row.expiry_date,
    expiryTime: row.expiry_time ?? undefined,
    location: row.location,
    city: row.city ?? undefined,
    submittedDate: formatIdLocale(row.submitted_at),
    verifiedDate: formatIdLocale(row.verified_at),
    rejectedDate: formatIdLocale(row.rejected_at),
    rejectionReason: row.rejection_reason ?? undefined,
    image: row.image_url || "/placeholder.svg",
    status: row.status,
    notes: row.notes ?? undefined,
    contactPerson: row.contact_person ?? undefined,
    phone: row.phone ?? undefined,
    recipient: recipientProfile?.full_name ?? (
      row.status === "verified" ? "Belum ada penerima" :
      row.status === "dikirim" ? "Sedang dikirim" :
      row.status === "diterima" ? "Sudah diterima" :
      "Menunggu verifikasi"
    ),
    latitude: row.latitude ?? undefined,
    longitude: row.longitude ?? undefined,
    distance: row.distance_km != null ? `${row.distance_km} km` : undefined,
    rating: 4.5,
    reviews: 0,
    donorId: row.donor_id,
    recipientId: row.recipient_id ?? undefined,
  }
}

export function mapDistribution(row, donation, driver, recipient) {
  return {
    id: row.id,
    donationId: row.donation_id,
    donor: donation?.donor ?? "—",
    recipient: recipient?.full_name ?? "—",
    foodName: donation?.foodName ?? "—",
    quantity: donation?.quantity ?? "—",
    driver: driver?.name ?? "—",
    driverPhone: driver?.phone ?? "—",
    status: row.status,
    pickupTime: row.pickup_scheduled_at
      ? formatIdLocale(row.pickup_scheduled_at)
      : "Belum dijadwalkan",
    deliveryTime: row.delivered_at ? formatIdLocale(row.delivered_at) : "-",
    distance: row.distance_km != null ? `${row.distance_km} km` : "—",
  }
}

export function mapRequest(row, donation, donorProfile) {
  return {
    id: row.id,
    donationId: row.donation_id,
    foodName: donation?.food_name ?? "—",
    donor: donorProfile?.full_name ?? "—",
    quantity: donation?.quantity ?? "—",
    status: row.status,
    requestDate: formatIdLocale(row.requested_at),
    expiryDate: donation?.expiry_date ?? "—",
    pickupTime: row.status === "accepted" ? "Akan dijadwalkan" : "Menunggu konfirmasi",
    reason: row.reason,
    rejectionReason: row.rejection_reason,
    image: donation?.image_url || "/placeholder.svg",
  }
}
