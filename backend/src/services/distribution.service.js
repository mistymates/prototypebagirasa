import { getSupabase } from "../config/supabase.js"
import { mapDistribution } from "../utils/mappers.js"
import { getDonationById } from "./donation.service.js"
import { ApiError } from "../middleware/errorHandler.js"

export async function listDistributions({ status, recipientId }) {
  const supabase = getSupabase()
  let query = supabase
    .from("distributions")
    .select("*, donations(*), drivers(*), donation_requests(recipient_id)")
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
    .select("*, donations(*), drivers(*), donation_requests(recipient_id)")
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
  if (donation.status !== "verified") {
    throw new ApiError(400, "Hanya donasi terverifikasi yang bisa didistribusikan")
  }

  const { data: existing } = await supabase
    .from("distributions")
    .select("id")
    .eq("donation_id", donationId)
    .maybeSingle()

  if (existing) throw new ApiError(409, "Distribusi untuk donasi ini sudah ada")

  const { data, error } = await supabase
    .from("distributions")
    .insert({
      donation_id: donationId,
      driver_id: driverId || null,
      request_id: requestId || null,
      status: "pending",
      pickup_scheduled_at: pickupScheduledAt || null,
    })
    .select("*")
    .single()

  if (error) throw new ApiError(500, error.message)

  // Donasi tetap "verified" sampai driver benar-benar mulai pickup (in-transit)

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
      .from("donations")
      .update({ status: "dikirim" })
      .eq("id", data.donation_id)
    await supabase
      .from("tracking_events")
      .update({ completed: true, occurred_at: new Date().toISOString() })
      .eq("donation_id", data.donation_id)
      .eq("label", "Pickup Driver")
  }

  if (status === "delivered") {
    await supabase
      .from("donations")
      .update({ status: "diterima" })
      .eq("id", data.donation_id)
  }

  const donation = await getDonationById(data.donation_id)
  const { data: driver } = data.driver_id
    ? await supabase.from("drivers").select("*").eq("id", data.driver_id).single()
    : { data: null }

  return mapDistribution(data, donation, driver, null)
}

export async function confirmReceiptByRequest(requestId, recipientId, body) {
  const supabase = getSupabase()
  const { data: request } = await supabase
    .from("donation_requests")
    .select("id, recipient_id, donation_id")
    .eq("id", requestId)
    .single()

  if (!request) throw new ApiError(404, "Permohonan tidak ditemukan")
  if (request.recipient_id !== recipientId) throw new ApiError(403, "Bukan permohonan Anda")

  const { data: dist } = await supabase
    .from("distributions")
    .select("id")
    .eq("donation_id", request.donation_id)
    .maybeSingle()

  if (!dist) {
    throw new ApiError(400, "Distribusi belum dibuat oleh admin untuk donasi ini")
  }

  return confirmReceipt(dist.id, recipientId, body)
}

export async function confirmReceipt(distributionId, recipientId, { rating, review, photoUrl }) {
  const supabase = getSupabase()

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
    photo_url: photoUrl || null,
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

  return { success: true, message: "Penerimaan dikonfirmasi" }
}
