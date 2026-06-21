import { ApiError } from "./errorHandler.js"

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, "Belum login"))
    }
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, "Akses ditolak untuk role ini"))
    }
    next()
  }
}
