import { Router } from "express"
import { asyncHandler } from "../utils/asyncHandler.js"
import { authenticate } from "../middleware/auth.js"
import { requireRole } from "../middleware/requireRole.js"
import * as donor from "../controllers/donor.controller.js"

const router = Router()

router.use(authenticate, requireRole("donor", "admin"))

router.get("/donations", asyncHandler(donor.listMyDonations))
router.post("/donations", asyncHandler(donor.createDonation))
router.get("/donations/:id", asyncHandler(donor.getDonation))
router.delete("/donations/:id", asyncHandler(donor.deleteDonation))
router.get("/requests", asyncHandler(donor.listIncomingRequests))
router.patch("/requests/:id/delivery", asyncHandler(donor.updateRequestDelivery))

export default router
