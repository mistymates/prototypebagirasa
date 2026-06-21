import { getSupabase } from "../config/supabase.js"
import { mapRequest } from "../utils/mappers.js"
import { ApiError } from "../middleware/errorHandler.js"

export async function createRequest(recipientId, { donationId, numberOfPeople, reason }) {
  const supabase = getSupabase()

  const { data: donation } = await supabase
    .from("donations")
    .select("*")
    .eq("id", donationId)
    .single()

  if (!donation) throw new ApiError(404, "Donasi tidak ditemukan")
  if (donation.status !== "verified") {
    throw new ApiError(400, "Donasi belum diverifikasi admin")
  }

  const { data, error } = await supabase
    .from("donation_requests")
    .insert({
      donation_id: donationId,
      recipient_id: recipientId,
      number_of_people: numberOfPeople || 1,
      reason,
      status: "pending",
    })
    .select("*")
    .single()

  if (error) {
    if (error.code === "23505") throw new ApiError(409, "Anda sudah mengajukan permohonan untuk donasi ini")
    throw new ApiError(500, error.message)
  }

  const { data: donor } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", donation.donor_id)
    .single()

  return mapRequest(data, donation, donor)
}

export async function listRequests({ recipientId, status }) {
  const supabase = getSupabase()
  let query = supabase
    .from("donation_requests")
    .select("*, donations(*)")
    .order("requested_at", { ascending: false })

  if (recipientId) query = query.eq("recipient_id", recipientId)
  if (status) query = query.eq("status", status)

  const { data, error } = await query
  if (error) throw new ApiError(500, error.message)

  const donorIds = (data || []).map((r) => r.donations?.donor_id).filter(Boolean)
  const { data: donors } = donorIds.length
    ? await supabase.from("profiles").select("id, full_name").in("id", [...new Set(donorIds)])
    : { data: [] }

  const donorMap = new Map((donors || []).map((d) => [d.id, d]))

  return (data || []).map((row) =>
    mapRequest(row, row.donations, donorMap.get(row.donations?.donor_id)),
  )
}
