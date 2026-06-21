import { getSupabase } from "../config/supabase.js"
import { ApiError } from "../middleware/errorHandler.js"

export async function getAdminReports() {
  const supabase = getSupabase()

  const [
    { count: totalDonations },
    { count: verified },
    { count: pending },
    { count: rejected },
    { count: delivered },
    { data: byCategory },
    { data: topDonors },
  ] = await Promise.all([
    supabase.from("donations").select("*", { count: "exact", head: true }),
    supabase.from("donations").select("*", { count: "exact", head: true }).eq("status", "verified"),
    supabase.from("donations").select("*", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("donations").select("*", { count: "exact", head: true }).eq("status", "rejected"),
    supabase.from("distributions").select("*", { count: "exact", head: true }).eq("status", "delivered"),
    supabase.from("donations").select("category"),
    supabase.from("donations").select("donor_id, profiles(full_name)").limit(100),
  ])

  if (byCategory === null && topDonors === null) {
    throw new ApiError(500, "Gagal memuat laporan")
  }

  const categoryCount = {}
  for (const row of byCategory || []) {
    categoryCount[row.category] = (categoryCount[row.category] || 0) + 1
  }

  const donorCount = {}
  for (const row of topDonors || []) {
    const name = row.profiles?.full_name || row.donor_id
    donorCount[name] = (donorCount[name] || 0) + 1
  }

  const topDonorsList = Object.entries(donorCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, donations: count }))

  const chartData = [
    { name: "Pending", value: pending || 0 },
    { name: "Terverifikasi", value: verified || 0 },
    { name: "Ditolak", value: rejected || 0 },
    { name: "Terkirim", value: delivered || 0 },
  ]

  return {
    summary: {
      totalDonations: totalDonations || 0,
      verified: verified || 0,
      pending: pending || 0,
      rejected: rejected || 0,
      deliveredDistributions: delivered || 0,
    },
    chartData,
    categoryBreakdown: Object.entries(categoryCount).map(([name, value]) => ({ name, value })),
    topDonors: topDonorsList,
  }
}

export async function getDashboardSummary() {
  const supabase = getSupabase()

  const [total, pending, verified, rejected, users] = await Promise.all([
    supabase.from("donations").select("*", { count: "exact", head: true }),
    supabase.from("donations").select("*", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("donations").select("*", { count: "exact", head: true }).eq("status", "verified"),
    supabase.from("donations").select("*", { count: "exact", head: true }).eq("status", "rejected"),
    supabase.from("profiles").select("*", { count: "exact", head: true }),
  ])

  return {
    totalUsers: users.count || 0,
    totalDonations: total.count || 0,
    donationsPending: pending.count || 0,
    donationsVerified: verified.count || 0,
    donationsRejected: rejected.count || 0,
  }
}

export async function getDonationChartData() {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from("donations")
    .select("submitted_at, status")
    .order("submitted_at", { ascending: true })

  if (error) throw new ApiError(500, error.message)

  const byMonth = {}
  for (const row of data || []) {
    const d = new Date(row.submitted_at)
    const key = d.toLocaleString("id-ID", { month: "short" })
    if (!byMonth[key]) byMonth[key] = { name: key, donations: 0, verified: 0 }
    byMonth[key].donations += 1
    if (row.status === "verified" || row.status === "dikirim" || row.status === "diterima") {
      byMonth[key].verified += 1
    }
  }

  const chartData = Object.values(byMonth)
  return chartData.length > 0 ? chartData : [{ name: "—", donations: 0, verified: 0 }]
}
