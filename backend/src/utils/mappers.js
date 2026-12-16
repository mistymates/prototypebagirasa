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
    quantityUnit: row.quantity_unit ?? undefined,
    portionsTotal: row.portions_total ?? undefined,
    portionsRemaining: row.portions_remaining ?? undefined,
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
  const req = row.donation_requests
  return {
    id: row.id,
    donationId: row.donation_id,
    donor: donation?.donor ?? "—",
    recipient: recipient?.full_name ?? donation?.recipient ?? "—",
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
    requestId: row.request_id ?? undefined,
    deliveryMethod: req?.delivery_method ?? undefined,
    deliveryStatus: req?.delivery_status ?? undefined,
    deliveryAddress: req?.delivery_address ?? undefined,
    recipientPhone: req?.recipient_phone ?? undefined,
    donorAddress: donation ? [donation.location, donation.city].filter(Boolean).join(", ") : undefined,
  }
}

/**
 * @param row            donation_requests row
 * @param donation       donations row (snake_case, raw)
 * @param donorProfile   profiles row donatur
 * @param recipientProfile profiles row penerima (opsional)
 */
export function mapRequest(row, donation, donorProfile, recipientProfile) {
  const deliveryStatus = row.delivery_status ?? (row.status === "accepted" ? "awaiting_donor" : row.status === "rejected" ? "rejected" : "awaiting_admin")
  return {
    id: row.id,
    donationId: row.donation_id,
    foodName: donation?.food_name ?? "—",
    donor: donorProfile?.full_name ?? donation?.contact_person ?? "—",
    donorPhone: donation?.phone || donorProfile?.phone || undefined,
    donorAddress: donation ? [donation.location, donation.city].filter(Boolean).join(", ") : undefined,
    quantity: donation?.quantity ?? "—",
    quantityUnit: donation?.quantity_unit ?? undefined,
    portionsTotal: donation?.portions_total ?? undefined,
    portionsRemaining: donation?.portions_remaining ?? undefined,
    portionsRequested: row.portions_requested ?? 1,
    peopleServed: row.people_served ?? undefined,
    proofPhotoUrl: row.proof_photo_url ?? undefined,
    proofStatus: row.proof_status ?? undefined,
    proofNote: row.proof_note ?? undefined,
    proofReviewedDate: formatIdLocale(row.proof_reviewed_at),
    status: row.status,
    requestDate: formatIdLocale(row.requested_at),
    reviewedDate: formatIdLocale(row.reviewed_at),
    handedOverDate: formatIdLocale(row.handed_over_at),
    completedDate: formatIdLocale(row.completed_at),
    expiryDate: donation?.expiry_date ?? "—",
    pickupTime: row.status === "accepted" ? "Akan dijadwalkan" : "Menunggu konfirmasi",
    reason: row.reason,
    numberOfPeople: row.number_of_people ?? 1,
    rejectionReason: row.rejection_reason ?? undefined,
    image: donation?.image_url || "/placeholder.svg",
    deliveryMethod: row.delivery_method ?? "pickup",
    deliveryStatus,
    deliveryAddress: row.delivery_address ?? undefined,
    deliveryNotes: row.delivery_notes ?? undefined,
    recipientId: row.recipient_id,
    recipientName: recipientProfile?.full_name ?? undefined,
    recipientPhone: row.recipient_phone || recipientProfile?.phone || undefined,
  }
}
