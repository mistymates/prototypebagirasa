import { Router } from "express"
import { isSupabaseConfigured } from "../config/supabase.js"
import adminRoutes from "./admin.routes.js"
import donorRoutes from "./donor.routes.js"
import recipientRoutes from "./recipient.routes.js"
import authRoutes from "./auth.routes.js"

const router = Router()

router.get("/health", (_req, res) => {
  res.json({
    success: true,
    message: "BagiRasa API is running",
    supabase: isSupabaseConfigured(),
    timestamp: new Date().toISOString(),
  })
})

router.use("/auth", authRoutes)
router.use("/admin", adminRoutes)
router.use("/donor", donorRoutes)
router.use("/recipient", recipientRoutes)

export default router
