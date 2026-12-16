import * as donationService from "../services/donation.service.js"
import * as distributionService from "../services/distribution.service.js"
import * as reportService from "../services/report.service.js"
import * as profileService from "../services/profile.service.js"
import * as requestService from "../services/request.service.js"

export async function listRequests(req, res) {
  const { status, deliveryStatus } = req.query
  const data = await requestService.listRequests({ status, deliveryStatus, withHistory: true })
  res.json({ success: true, data })
}

export async function reviewProof(req, res) {
  const { valid, note } = req.body
  if (typeof valid !== "boolean") {
    return res.status(400).json({ success: false, message: "Field valid (boolean) wajib" })
  }
  const adminId = req.user.profile?.id ?? null
  const data = await requestService.reviewProof(req.params.id, adminId, { valid, note })
  res.json({ success: true, data })
}

export async function reviewRequest(req, res) {
  const { approved, rejectionReason } = req.body
  if (typeof approved !== "boolean") {
    return res.status(400).json({ success: false, message: "Field approved (boolean) wajib" })
  }
  // reviewed_by FK ke profiles — pada mode dev bypass profil belum tentu ada
  const adminId = req.user.profile?.id ?? null
  const data = await requestService.reviewRequest(req.params.id, adminId, { approved, rejectionReason })
  res.json({ success: true, data })
}

export async function getDashboard(req, res) {
  const summary = await reportService.getDashboardSummary()
  const chartData = await reportService.getDonationChartData()
  const pending = await donationService.listDonations({ status: "pending" })
  res.json({
    success: true,
    data: { summary, chartData, pendingVerifications: pending.slice(0, 10) },
  })
}

export async function listDonations(req, res) {
  const { status, search } = req.query
  const items = await donationService.listDonations({ status, search })
  res.json({ success: true, data: items })
}

export async function verifyDonation(req, res) {
  const { approved, rejectionReason } = req.body
  if (typeof approved !== "boolean") {
    return res.status(400).json({ success: false, message: "Field approved (boolean) wajib" })
  }
  const data = await donationService.verifyDonation(req.params.id, { approved, rejectionReason })
  res.json({ success: true, data })
}

export async function listDistributions(req, res) {
  const { status } = req.query
  const data = await distributionService.listDistributions({ status })
  res.json({ success: true, data })
}

export async function createDistribution(req, res) {
  const { donationId, driverId, pickupScheduledAt, requestId } = req.body
  if (!donationId) {
    return res.status(400).json({ success: false, message: "donationId wajib" })
  }
  const data = await distributionService.createDistribution({
    donationId,
    driverId,
    pickupScheduledAt,
    requestId,
  })
  res.status(201).json({ success: true, data })
}

export async function updateDistribution(req, res) {
  const data = await distributionService.updateDistributionStatus(req.params.id, req.body)
  res.json({ success: true, data })
}

export async function getReports(req, res) {
  const data = await reportService.getAdminReports()
  res.json({ success: true, data })
}

export async function geocodeDonations(req, res) {
  const result = await donationService.geocodeExistingDonations()
  res.json({ success: true, data: result })
}

export async function syncDistances(req, res) {
  const result = await distributionService.syncDistanceKm()
  res.json({ success: true, data: result })
}

export async function listUsers(req, res) {
  const { search, role } = req.query
  const data = await profileService.listProfiles({ search, role })
  res.json({ success: true, data })
}

export async function updateUserStatus(req, res) {
  const { status } = req.body
  if (!["active", "suspended"].includes(status)) {
    return res.status(400).json({ success: false, message: "status harus active atau suspended" })
  }
  const data = await profileService.updateUserStatus(req.params.id, status)
  res.json({ success: true, data })
}
