import { Router } from "express"
import { asyncHandler } from "../utils/asyncHandler.js"
import { authenticate } from "../middleware/auth.js"
import { requireRole } from "../middleware/requireRole.js"
import * as recipient from "../controllers/recipient.controller.js"

const router = Router()

router.use(authenticate, requireRole("recipient", "admin"))

router.get("/donations", asyncHandler(recipient.listAvailableDonations))
router.get("/donations/:id", asyncHandler(recipient.getDonation))
router.post("/requests", asyncHandler(recipient.createRequest))
router.get("/requests", asyncHandler(recipient.listRequests))
router.get("/distributions", asyncHandler(recipient.listDistributions))
router.get("/distributions/:id", asyncHandler(recipient.getDistribution))
router.put("/distributions/:id/confirm", asyncHandler(recipient.confirmDistribution))
router.put("/requests/:id/confirm", asyncHandler(recipient.confirmByRequest))

export default router
