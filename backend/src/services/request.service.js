import { getSupabase } from "../config/supabase.js"
import { mapRequest } from "../utils/mappers.js"
import { ApiError } from "../middleware/errorHandler.js"
import { createDistribution, updateDistributionStatus } from "./distribution.service.js"

export const DELIVERY_METHODS = ["pickup", "delivery"]

/** Transisi status yang boleh dilakukan donatur, per metode */
const DONOR_TRANSITIONS = {
  pickup: {
    awaiting_donor: ["ready_for_pickup", "picked_up"],
    ready_for_pickup: ["picked_up"],
  },
  delivery: {
    awaiting_donor: ["in_transit"],
    in_transit: ["delivered"],
  },
}

/** Status yang menandakan donasi sudah diserahkan donatur → penerima boleh konfirmasi */
export const HANDED_OVER_STATUSES = ["picked_up", "delivered"]

async function loadProfileMap(supabase, ids, columns = "id, full_name, phone") {
  const unique = [...new Set(ids.filter(Boolean))]
  if (!unique.length) return new Map()
  const { data } = await supabase.from("profiles").select(columns).in("id", unique)
  return new Map((data || []).map((p) => [p.id, p]))
}

async function mapRows(supabase, rows) {
  const profiles = await loadProfileMap(supabase, [
    ...rows.map((r) => r.donations?.donor_id),
    ...rows.map((r) => r.recipient_id),
  ])
  return rows.map((row) =>
    mapRequest(row, row.donations, profiles.get(row.donations?.donor_id), profiles.get(row.recipient_id)),
  )
}

async function notify(supabase, userId, title, message, actionUrl) {
  if (!userId) return
  // Notifikasi bersifat best-effort; kegagalan tidak membatalkan alur utama
  await supabase
    .from("notifications")
    .insert({ user_id: userId, type: "request", title, message, action_url: actionUrl || null })
}

async function getRequestRow(supabase, id) {
  const { data, error } = await supabase
    .from("donation_requests")
    .select("*, donations(*)")
    .eq("id", id)
    .maybeSingle()
  if (error) throw new ApiError(500, error.message)
  if (!data) throw new ApiError(404, "Permohonan tidak ditemukan")
  return data
}

// =============================================================================
// RECIPIENT
// =============================================================================

export async function createRequest(
  recipientId,
  { donationId, numberOfPeople, reason, deliveryMethod, deliveryAddress, deliveryNotes },
) {
  const supabase = getSupabase()

  const method = deliveryMethod || "pickup"
  if (!DELIVERY_METHODS.includes(method)) {
    throw new ApiError(400, "deliveryMethod harus 'pickup' atau 'delivery'")
  }

  const { data: donation } = await supabase
    .from("donations")
    .select("*")
    .eq("id", donationId)
    .single()

  if (!donation) throw new ApiError(404, "Donasi tidak ditemukan")
  if (donation.status !== "verified") {
    throw new ApiError(400, "Donasi belum diverifikasi admin")
  }
  if (donation.recipient_id) {
    throw new ApiError(400, "Donasi ini sudah dialokasikan ke penerima lain")
  }

  const { data: recipient } = await supabase
    .from("profiles")
    .select("full_name, phone, address, city")
    .eq("id", recipientId)
    .single()

  const profileAddress = [recipient?.address, recipient?.city].filter(Boolean).join(", ")
  const address = (deliveryAddress || "").trim() || profileAddress

  if (method === "delivery" && !address) {
    throw new ApiError(400, "Alamat penerima wajib diisi untuk metode Dikirim oleh Donatur")
  }

  const { data, error } = await supabase
    .from("donation_requests")
    .insert({
      donation_id: donationId,
      recipient_id: recipientId,
      number_of_people: numberOfPeople || 1,
      reason,
      status: "pending",
      delivery_method: method,
      delivery_address: address || null,
      recipient_phone: recipient?.phone || null,
      delivery_status: "awaiting_admin",
      delivery_notes: deliveryNotes || null,
    })
    .select("*")
    .single()

  if (error) {
    if (error.code === "23505") throw new ApiError(409, "Anda sudah mengajukan permohonan untuk donasi ini")
    throw new ApiError(500, error.message)
  }

  const { data: donor } = await supabase
    .from("profiles")
    .select("full_name, phone")
    .eq("id", donation.donor_id)
    .single()

  return mapRequest(data, donation, donor, recipient)
}

export async function listRequests({ recipientId, status, deliveryStatus }) {
  const supabase = getSupabase()
  let query = supabase
    .from("donation_requests")
    .select("*, donations(*)")
    .order("requested_at", { ascending: false })

  if (recipientId) query = query.eq("recipient_id", recipientId)
  if (status) query = query.eq("status", status)
  if (deliveryStatus) query = query.eq("delivery_status", deliveryStatus)

  const { data, error } = await query
  if (error) throw new ApiError(500, error.message)

  return mapRows(supabase, data || [])
}

// =============================================================================
// ADMIN
// =============================================================================

export async function reviewRequest(id, adminId, { approved, rejectionReason }) {
  const supabase = getSupabase()
  const row = await getRequestRow(supabase, id)

  if (row.status !== "pending") {
    throw new ApiError(400, "Permohonan ini sudah ditinjau sebelumnya")
  }

  const now = new Date().toISOString()

  if (!approved) {
    const { error } = await supabase
      .from("donation_requests")
      .update({
        status: "rejected",
        delivery_status: "rejected",
        rejection_reason: rejectionReason || "Permohonan tidak memenuhi kriteria",
        reviewed_at: now,
        reviewed_by: adminId,
      })
      .eq("id", id)
    if (error) throw new ApiError(500, error.message)

    await notify(supabase, row.recipient_id, "Permohonan Ditolak", `Permohonan ${row.donations?.food_name ?? "donasi"} ditolak admin.`, "/recipient/permohonan")
    return (await mapRows(supabase, [await getRequestRow(supabase, id)]))[0]
  }

  const donation = row.donations
  if (!donation || donation.status !== "verified") {
    throw new ApiError(400, "Donasi tidak lagi tersedia untuk dialokasikan")
  }
  if (donation.recipient_id && donation.recipient_id !== row.recipient_id) {
    throw new ApiError(409, "Donasi ini sudah dialokasikan ke penerima lain")
  }

  const { error } = await supabase
    .from("donation_requests")
    .update({
      status: "accepted",
      delivery_status: "awaiting_donor",
      rejection_reason: null,
      reviewed_at: now,
      reviewed_by: adminId,
    })
    .eq("id", id)
  if (error) throw new ApiError(500, error.message)

  // Kunci donasi ke penerima ini
  await supabase.from("donations").update({ recipient_id: row.recipient_id }).eq("id", row.donation_id)

  // Permohonan lain untuk donasi yang sama otomatis ditolak
  await supabase
    .from("donation_requests")
    .update({
      status: "rejected",
      delivery_status: "rejected",
      rejection_reason: "Donasi sudah dialokasikan ke penerima lain",
      reviewed_at: now,
      reviewed_by: adminId,
    })
    .eq("donation_id", row.donation_id)
    .eq("status", "pending")
    .neq("id", id)

  // Buat (atau tautkan) record distribusi agar terpantau di dashboard admin
  const { data: existingDist } = await supabase
    .from("distributions")
    .select("id")
    .eq("donation_id", row.donation_id)
    .maybeSingle()

  if (existingDist) {
    await supabase.from("distributions").update({ request_id: id }).eq("id", existingDist.id)
  } else {
    try {
      await createDistribution({ donationId: row.donation_id, requestId: id })
    } catch (err) {
      console.error("[reviewRequest] gagal membuat distribusi:", err.message)
    }
  }

  const methodLabel = row.delivery_method === "delivery" ? "dikirim ke alamat penerima" : "diambil sendiri oleh penerima"
  await notify(supabase, row.recipient_id, "Permohonan Disetujui", `Permohonan ${donation.food_name} disetujui. Donasi akan ${methodLabel}.`, "/recipient/permohonan")
  await notify(supabase, donation.donor_id, "Permintaan Donasi Baru", `Donasi ${donation.food_name} akan ${methodLabel}. Silakan cek Permintaan Masuk.`, "/donor/permintaan")

  return (await mapRows(supabase, [await getRequestRow(supabase, id)]))[0]
}

// =============================================================================
// DONOR
// =============================================================================

export async function listDonorRequests(donorId, { deliveryStatus } = {}) {
  const supabase = getSupabase()
  let query = supabase
    .from("donation_requests")
    .select("*, donations!inner(*)")
    .eq("donations.donor_id", donorId)
    .eq("status", "accepted")
    .order("reviewed_at", { ascending: false })

  if (deliveryStatus) query = query.eq("delivery_status", deliveryStatus)

  const { data, error } = await query
  if (error) throw new ApiError(500, error.message)

  return mapRows(supabase, data || [])
}

export async function updateDeliveryStatusByDonor(id, donorId, { deliveryStatus, deliveryNotes }) {
  const supabase = getSupabase()
  const row = await getRequestRow(supabase, id)

  if (row.donations?.donor_id !== donorId) throw new ApiError(403, "Bukan donasi Anda")
  if (row.status !== "accepted") throw new ApiError(400, "Permohonan belum disetujui admin")

  const method = row.delivery_method || "pickup"
  const allowed = DONOR_TRANSITIONS[method]?.[row.delivery_status] || []
  if (!allowed.includes(deliveryStatus)) {
    throw new ApiError(400, `Status tidak dapat diubah dari '${row.delivery_status}' ke '${deliveryStatus}'`)
  }

  const updates = { delivery_status: deliveryStatus }
  if (deliveryNotes !== undefined) updates.delivery_notes = deliveryNotes || null
  if (HANDED_OVER_STATUSES.includes(deliveryStatus)) updates.handed_over_at = new Date().toISOString()

  const { error } = await supabase.from("donation_requests").update(updates).eq("id", id)
  if (error) throw new ApiError(500, error.message)

  // Sinkronkan ke tabel distribusi (dipantau admin)
  if (deliveryStatus !== "ready_for_pickup") {
    const { data: dist } = await supabase
      .from("distributions")
      .select("id, status")
      .eq("donation_id", row.donation_id)
      .maybeSingle()
    if (dist && dist.status === "pending") {
      await updateDistributionStatus(dist.id, { status: "in-transit" })
    }
  }

  const food = row.donations?.food_name ?? "donasi"
  const messages = {
    ready_for_pickup: ["Donasi Siap Diambil", `${food} siap diambil di lokasi donatur.`],
    picked_up: ["Donasi Sudah Diambil", `Donatur menandai ${food} sudah diambil. Silakan konfirmasi penerimaan.`],
    in_transit: ["Donasi Sedang Dikirim", `${food} sedang dalam perjalanan ke alamat Anda.`],
    delivered: ["Donasi Sudah Dikirim", `${food} sudah dikirim. Silakan konfirmasi penerimaan.`],
  }
  const [title, message] = messages[deliveryStatus]
  await notify(supabase, row.recipient_id, title, message, "/recipient/permohonan")

  return (await mapRows(supabase, [await getRequestRow(supabase, id)]))[0]
}
