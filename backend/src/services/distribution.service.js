import { getSupabase } from "../config/supabase.js"
import { mapDistribution } from "../utils/mappers.js"
import { getDonationById, refreshDonationStatus } from "./donation.service.js"
import { uploadDonationImage } from "./storage.service.js"
import { ApiError } from "../middleware/errorHandler.js"
import { geocodeLocation, haversineKm } from "../utils/geocode.js"

/** Status permohonan yang menandakan donasi sudah diserahkan donatur */
const HANDED_OVER_STATUSES = ["picked_up", "delivered"]

/**
 * Distribusi milik satu permohonan. Data lama (sebelum sisa porsi) punya satu
 * distribusi per donasi, jadi dicari juga lewat donation_id sebagai cadangan.
 */
export async function findDistributionForRequest(requestId, donationId) {
  const supabase = getSupabase()
  const { data: byRequest } = await supabase
    .from("distributions")
    .select("id, status")
    .eq("request_id", requestId)
    .maybeSingle()
  if (byRequest) return byRequest

  const { data: legacy } = await supabase
    .from("distributions")
    .select("id, status, request_id")
    .eq("donation_id", donationId)
    .is("request_id", null)
    .limit(1)
  return legacy?.[0] ?? null
}

export async function listDistributions({ status, recipientId }) {
  const supabase = getSupabase()
  let query = supabase
    .from("distributions")
    .select("*, donations(*), drivers(*), donation_requests(recipient_id, delivery_method, delivery_status, delivery_address, recipient_phone)")
    .order("created_at", { ascending: false })

  if (status) query = query.eq("status", status)

  const { data, error } = await query
  if (error) throw new ApiError(500, error.message)

  let rows = data || []

  if (recipientId) {
    rows = rows.filter((r) => {
      const reqRecipient = r.donation_requests?.recipient_id
      const donationRecipient = r.donations?.recipient_id
      return reqRecipient === recipientId || donationRecipient === recipientId
    })
  }

  const recipientIds = rows
    .map((r) => r.donation_requests?.recipient_id || r.donations?.recipient_id)
    .filter(Boolean)

  const { data: profiles } = recipientIds.length
    ? await supabase.from("profiles").select("id, full_name").in("id", [...new Set(recipientIds)])
    : { data: [] }

  const profileMap = new Map((profiles || []).map((p) => [p.id, p]))

  return Promise.all(
    rows.map(async (row) => {
      const donation = row.donations
        ? await getDonationById(row.donation_id).catch(() => null)
        : null
      const recipientIdResolved =
        row.donation_requests?.recipient_id || row.donations?.recipient_id
      return mapDistribution(
        row,
        donation,
        row.drivers,
        profileMap.get(recipientIdResolved),
      )
    }),
  )
}

export async function getDistributionById(id, recipientId) {
  const supabase = getSupabase()
  const { data: row, error } = await supabase
    .from("distributions")
    .select("*, donations(*), drivers(*), donation_requests(recipient_id, delivery_method, delivery_status, delivery_address, recipient_phone)")
    .eq("id", id)
    .single()

  if (error || !row) throw new ApiError(404, "Distribusi tidak ditemukan")

  const rid = row.donation_requests?.recipient_id || row.donations?.recipient_id
  if (recipientId && rid && rid !== recipientId) {
    throw new ApiError(403, "Bukan distribusi Anda")
  }

  const donation = await getDonationById(row.donation_id)
  const { data: recipient } = rid
    ? await supabase.from("profiles").select("id, full_name").eq("id", rid).single()
    : { data: null }

  return mapDistribution(row, donation, row.drivers, recipient)
}

export async function createDistribution({ donationId, driverId, pickupScheduledAt, requestId }) {
  const supabase = getSupabase()

  const donation = await getDonationById(donationId)
  if (!["verified", "dikirim"].includes(donation.status)) {
    throw new ApiError(400, "Hanya donasi terverifikasi yang bisa didistribusikan")
  }

  // Satu distribusi per permohonan (atau satu per donasi untuk distribusi manual tanpa permohonan)
  let existingQuery = supabase.from("distributions").select("id").eq("donation_id", donationId)
  existingQuery = requestId ? existingQuery.eq("request_id", requestId) : existingQuery.is("request_id", null)
  const { data: existing } = await existingQuery.limit(1)

  if (existing?.length) throw new ApiError(409, "Distribusi untuk permohonan ini sudah ada")

  // Hitung jarak donor → penerima jika ada request
  let distanceKm = null
  if (requestId) {
    const { data: request } = await supabase
      .from("donation_requests")
      .select("recipient_id")
      .eq("id", requestId)
      .single()
    if (request?.recipient_id) {
      const { data: recipientProfile } = await supabase
        .from("profiles")
        .select("address, city")
        .eq("id", request.recipient_id)
        .single()
      const recipientText = [recipientProfile?.address, recipientProfile?.city].filter(Boolean).join(", ")
      const donationRow = await supabase.from("donations").select("latitude, longitude").eq("id", donationId).single()
      const donLat = donationRow.data?.latitude
      const donLon = donationRow.data?.longitude
      if (donLat && donLon && recipientText) {
        const recipCoords = await geocodeLocation(recipientText)
        if (recipCoords.latitude) {
          distanceKm = Math.round(haversineKm(donLat, donLon, recipCoords.latitude, recipCoords.longitude) * 10) / 10
        }
      }
    }
  }

  const { data, error } = await supabase
    .from("distributions")
    .insert({
      donation_id: donationId,
      driver_id: driverId || null,
      request_id: requestId || null,
      status: "pending",
      pickup_scheduled_at: pickupScheduledAt || null,
      distance_km: distanceKm,
    })
    .select("*")
    .single()

  if (error) throw new ApiError(500, error.message)

  const { data: driver } = driverId
    ? await supabase.from("drivers").select("*").eq("id", driverId).single()
    : { data: null }

  return mapDistribution(data, donation, driver, null)
}

export async function updateDistributionStatus(id, { status, driverId, pickupScheduledAt, deliveredAt }) {
  const supabase = getSupabase()

  const updates = { status }
  if (driverId) updates.driver_id = driverId
  if (pickupScheduledAt) updates.pickup_scheduled_at = pickupScheduledAt
  if (deliveredAt) updates.delivered_at = deliveredAt
  if (status === "delivered" && !deliveredAt) updates.delivered_at = new Date().toISOString()

  const { data, error } = await supabase
    .from("distributions")
    .update(updates)
    .eq("id", id)
    .select("*, donations(*)")
    .single()

  if (error) throw new ApiError(500, error.message)
  if (!data) throw new ApiError(404, "Distribusi tidak ditemukan")

  if (status === "in-transit") {
    await supabase
      .from("tracking_events")
      .update({ completed: true, occurred_at: new Date().toISOString() })
      .eq("donation_id", data.donation_id)
      .eq("label", "Pickup Driver")
  }

  // Status donasi mengikuti sisa porsi dan status seluruh penerimanya
  await refreshDonationStatus(data.donation_id)

  const donation = await getDonationById(data.donation_id)
  const { data: driver } = data.driver_id
    ? await supabase.from("drivers").select("*").eq("id", data.driver_id).single()
    : { data: null }

  return mapDistribution(data, donation, driver, null)
}

export async function syncDistanceKm() {
  const supabase = getSupabase()

  // Ambil distribusi yang belum punya jarak, beserta request penerima dan koordinat donasi
  const { data: rows, error } = await supabase
    .from("distributions")
    .select("id, donation_id, request_id, donation_requests(recipient_id), donations(latitude, longitude)")
    .is("distance_km", null)

  if (error) throw new ApiError(500, error.message)

  let synced = 0
  for (const row of rows || []) {
    const recipientId = row.donation_requests?.recipient_id
    const donLat = row.donations?.latitude
    const donLon = row.donations?.longitude

    if (!recipientId || !donLat || !donLon) continue

    const { data: profile } = await supabase
      .from("profiles")
      .select("address, city")
      .eq("id", recipientId)
      .single()

    const addressText = [profile?.address, profile?.city].filter(Boolean).join(", ")
    if (!addressText) continue

    const recipCoords = await geocodeLocation(addressText)
    if (!recipCoords.latitude) continue

    const distanceKm = Math.round(haversineKm(donLat, donLon, recipCoords.latitude, recipCoords.longitude) * 10) / 10
    await supabase.from("distributions").update({ distance_km: distanceKm }).eq("id", row.id)
    synced++

    // Nominatim rate limit
    await new Promise((r) => setTimeout(r, 1100))
  }

  return { synced, total: rows?.length ?? 0 }
}

export async function confirmReceiptByRequest(requestId, recipientId, body) {
  const supabase = getSupabase()
  const { data: request } = await supabase
    .from("donation_requests")
    .select("id, recipient_id, donation_id, status, delivery_status")
    .eq("id", requestId)
    .single()

  if (!request) throw new ApiError(404, "Permohonan tidak ditemukan")
  if (request.recipient_id !== recipientId) throw new ApiError(403, "Bukan permohonan Anda")
  if (request.status !== "accepted") throw new ApiError(400, "Permohonan belum disetujui admin")
  if (request.delivery_status === "completed") throw new ApiError(400, "Donasi sudah dikonfirmasi diterima")
  if (!HANDED_OVER_STATUSES.includes(request.delivery_status)) {
    throw new ApiError(400, "Donasi belum diserahkan/dikirim oleh donatur")
  }

  let dist = await findDistributionForRequest(request.id, request.donation_id)

  if (!dist) {
    const created = await createDistribution({ donationId: request.donation_id, requestId }).catch(() => null)
    dist = created ? { id: created.id } : null
  }
  if (!dist) {
    throw new ApiError(400, "Distribusi belum dibuat untuk donasi ini")
  }

  return confirmReceipt(dist.id, recipientId, body, requestId)
}

export async function confirmReceipt(
  distributionId,
  recipientId,
  { rating, review, photoUrl, peopleServed },
  requestId,
) {
  const supabase = getSupabase()

  // Bukti penyaluran wajib: foto + jumlah orang yang benar-benar dilayani
  if (!photoUrl) throw new ApiError(400, "Foto bukti penyaluran wajib diunggah")
  const served = Number.parseInt(peopleServed, 10)
  if (!Number.isInteger(served) || served < 1) {
    throw new ApiError(400, "Isi jumlah orang yang dilayani (minimal 1)")
  }
  const proofUrl = await uploadDonationImage(photoUrl, `proofs/${recipientId}`)

  const { data: dist } = await supabase
    .from("distributions")
    .select("*, donation_requests(recipient_id), donations(recipient_id)")
    .eq("id", distributionId)
    .single()

  if (!dist) throw new ApiError(404, "Distribusi tidak ditemukan")

  const rid = dist.donation_requests?.recipient_id || dist.donations?.recipient_id
  if (rid && rid !== recipientId) throw new ApiError(403, "Bukan distribusi Anda")

  const { error: confirmError } = await supabase.from("delivery_confirmations").upsert({
    distribution_id: distributionId,
    recipient_id: recipientId,
    photo_url: proofUrl,
    rating: rating || null,
    review: review || null,
    confirmed_at: new Date().toISOString(),
  })

  if (confirmError) throw new ApiError(500, confirmError.message)

  await updateDistributionStatus(distributionId, { status: "delivered" })

  await supabase
    .from("tracking_events")
    .update({ completed: true, occurred_at: new Date().toISOString() })
    .eq("donation_id", dist.donation_id)
    .in("label", ["Sedang Dikirim", "Diterima Penerima"])

  // Tutup siklus permohonan → masuk ke Riwayat penerima
  const reqId = requestId || dist.request_id
  if (reqId) {
    await supabase
      .from("donation_requests")
      .update({
        delivery_status: "completed",
        completed_at: new Date().toISOString(),
        proof_photo_url: proofUrl,
        people_served: served,
        proof_status: "pending",
        proof_note: null,
      })
      .eq("id", reqId)
  }
  await refreshDonationStatus(dist.donation_id)

  return { success: true, message: "Penerimaan dikonfirmasi" }
}
