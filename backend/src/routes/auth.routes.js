import { Router } from "express"
import { asyncHandler } from "../utils/asyncHandler.js"
import { authenticate } from "../middleware/auth.js"
import * as auth from "../controllers/auth.controller.js"
import { rateLimit } from "../middleware/rateLimit.js"

const router = Router()

// Maks 10 percobaan / 15 menit per IP dan per username
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  keyFn: (req) => [
    `ip:${req.ip}`,
    req.body?.username ? `user:${String(req.body.username).trim().toLowerCase()}` : null,
  ],
})

router.post("/login-username", loginLimiter, asyncHandler(auth.loginWithUsername))
router.post("/register", asyncHandler(auth.register))
router.get("/me", authenticate, asyncHandler(auth.getMe))
router.post("/sync-profile", authenticate, asyncHandler(auth.syncProfile))
router.patch("/me", authenticate, asyncHandler(auth.updateMe))
router.post("/complete-profile", authenticate, asyncHandler(auth.completeProfile))

export default router
