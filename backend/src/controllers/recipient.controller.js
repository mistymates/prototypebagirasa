import * as donationService from "../services/donation.service.js"
import * as distributionService from "../services/distribution.service.js"
import * as requestService from "../services/request.service.js"

export async function listAvailableDonations(req, res) {
  const { search } = req.query
  const data = await donationService.listDonations({ verifiedOnly: true, search })
  res.json({ success: true, data })
}

export async function getDonation(req, res) {
  const data = await donationService.getDonationById(req.params.id)
  if (data.status !== "verified") {
    return res.status(403).json({ success: false, message: "Donasi belum diverifikasi" })
  }
  res.json({ success: true, data })
}

export async function createRequest(req, res) {
  const { donationId, numberOfPeople, portionsRequested, reason, deliveryMethod, deliveryAddress, deliveryNotes } =
    req.body
  if (!donationId || !reason) {
    return res.status(400).json({ success: false, message: "donationId dan reason wajib" })
  }
  if (!requestService.DELIVERY_METHODS.includes(deliveryMethod)) {
    return res.status(400).json({
      success: false,
      message: "deliveryMethod wajib: 'pickup' (Ambil Sendiri) atau 'delivery' (Dikirim oleh Donatur)",
    })
  }
  if (deliveryMethod === "delivery" && !String(deliveryAddress || "").trim()) {
    return res.status(400).json({
      success: false,
      message: "Alamat penerima wajib diisi untuk metode Dikirim oleh Donatur",
    })
  }
  const data = await requestService.createRequest(req.user.id, {
    donationId,
    numberOfPeople,
    portionsRequested,
    reason,
    deliveryMethod,
    deliveryAddress,
    deliveryNotes,
  })
  res.status(201).json({ success: true, data })
}

export async function listRequests(req, res) {
  const { status, deliveryStatus } = req.query
  const data = await requestService.listRequests({ recipientId: req.user.id, status, deliveryStatus })
  res.json({ success: true, data })
}

export async function listDistributions(req, res) {
  const data = await distributionService.listDistributions({ recipientId: req.user.id })
  res.json({ success: true, data })
}

export async function getDistribution(req, res) {
  const data = await distributionService.getDistributionById(req.params.id, req.user.id)
  res.json({ success: true, data })
}

export async function confirmDistribution(req, res) {
  const { rating, review, photoUrl, peopleServed } = req.body
  const result = await distributionService.confirmReceipt(req.params.id, req.user.id, {
    rating,
    review,
    photoUrl,
    peopleServed,
  })
  res.json({ success: true, data: result })
}

export async function confirmByRequest(req, res) {
  const { rating, review, photoUrl, peopleServed } = req.body
  const result = await distributionService.confirmReceiptByRequest(req.params.id, req.user.id, {
    rating,
    review,
    photoUrl,
    peopleServed,
  })
  res.json({ success: true, data: result })
}
