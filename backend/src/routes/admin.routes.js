import { Router } from "express"
import { asyncHandler } from "../utils/asyncHandler.js"
import { authenticate } from "../middleware/auth.js"
import { requireRole } from "../middleware/requireRole.js"
import * as admin from "../controllers/admin.controller.js"

const router = Router()

router.use(authenticate, requireRole("admin"))

router.get("/dashboard", asyncHandler(admin.getDashboard))
router.get("/donations", asyncHandler(admin.listDonations))
router.put("/donations/:id/verify", asyncHandler(admin.verifyDonation))
router.get("/requests", asyncHandler(admin.listRequests))
router.patch("/requests/:id", asyncHandler(admin.reviewRequest))
router.patch("/requests/:id/proof", asyncHandler(admin.reviewProof))
router.get("/distributions", asyncHandler(admin.listDistributions))
router.post("/distributions", asyncHandler(admin.createDistribution))
router.put("/distributions/:id", asyncHandler(admin.updateDistribution))
router.get("/reports", asyncHandler(admin.getReports))
router.post("/donations/geocode", asyncHandler(admin.geocodeDonations))
router.post("/distributions/sync-distances", asyncHandler(admin.syncDistances))
router.get("/users", asyncHandler(admin.listUsers))
router.patch("/users/:id", asyncHandler(admin.updateUserStatus))

export default router
