import { Router } from "express"
import { asyncHandler } from "../utils/asyncHandler.js"
import { authenticate } from "../middleware/auth.js"
import * as auth from "../controllers/auth.controller.js"

const router = Router()

router.post("/register", asyncHandler(auth.register))
router.get("/me", authenticate, asyncHandler(auth.getMe))
router.post("/sync-profile", authenticate, asyncHandler(auth.syncProfile))
router.patch("/me", authenticate, asyncHandler(auth.updateMe))

export default router
