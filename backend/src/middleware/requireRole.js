import env from "../config/env.js"
import { ApiError } from "./errorHandler.js"

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, "Belum login"))
    }
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, "Akses ditolak untuk role ini"))
    }
    // Akun admin wajib sudah lolos verifikasi 2 langkah (token level aal2)
    if (req.user.role === "admin" && env.adminRequireMfa && !req.user.isDev && req.user.aal !== "aal2") {
      return next(new ApiError(403, "Verifikasi 2 langkah admin diperlukan. Silakan login ulang melalui portal admin."))
    }
    if (req.user.profile?.status === "suspended") {
      return next(new ApiError(403, "Akun Anda dinonaktifkan"))
    }
    next()
  }
}
