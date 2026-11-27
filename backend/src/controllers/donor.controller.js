import * as donationService from "../services/donation.service.js"
import * as requestService from "../services/request.service.js"

export async function listIncomingRequests(req, res) {
  const { deliveryStatus } = req.query
  const data = await requestService.listDonorRequests(req.user.id, { deliveryStatus })
  res.json({ success: true, data })
}

export async function updateRequestDelivery(req, res) {
  const { deliveryStatus, deliveryNotes } = req.body
  const allowed = ["ready_for_pickup", "picked_up", "in_transit", "delivered"]
  if (!allowed.includes(deliveryStatus)) {
    return res.status(400).json({
      success: false,
      message: `deliveryStatus harus salah satu dari: ${allowed.join(", ")}`,
    })
  }
  const data = await requestService.updateDeliveryStatusByDonor(req.params.id, req.user.id, {
    deliveryStatus,
    deliveryNotes,
  })
  res.json({ success: true, data })
}

export async function listMyDonations(req, res) {
  const { status, search } = req.query
  const data = await donationService.listDonations({
    donorId: req.user.id,
    status,
    search,
  })
  res.json({ success: true, data })
}

export async function createDonation(req, res) {
  const data = await donationService.createDonation(req.user.id, req.body)
  res.status(201).json({ success: true, data })
}

export async function getDonation(req, res) {
  const data = await donationService.getDonationById(req.params.id)
  if (data.donorId !== req.user.id && req.user.role !== "admin") {
    return res.status(403).json({ success: false, message: "Akses ditolak" })
  }
  const tracking = await donationService.getTracking(req.params.id)
  res.json({ success: true, data: { ...data, tracking } })
}

export async function deleteDonation(req, res) {
  await donationService.deleteDonation(req.params.id, req.user.id)
  res.json({ success: true, message: "Donasi dihapus" })
}
