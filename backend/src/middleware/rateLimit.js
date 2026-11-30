import { ApiError } from "./errorHandler.js"

/**
 * Rate limiter sederhana di memori (cukup untuk satu instance server).
 * keyFn menentukan kunci yang dihitung, misal IP atau IP+username.
 */
export function rateLimit({ windowMs, max, keyFn, message }) {
  const hits = new Map()

  // Bersihkan entri kedaluwarsa secara berkala
  setInterval(() => {
    const now = Date.now()
    for (const [key, entry] of hits) if (entry.resetAt <= now) hits.delete(key)
  }, windowMs).unref()

  return (req, _res, next) => {
    const keys = [].concat(keyFn(req)).filter(Boolean)
    const now = Date.now()
    for (const key of keys) {
      let entry = hits.get(key)
      if (!entry || entry.resetAt <= now) {
        entry = { count: 0, resetAt: now + windowMs }
        hits.set(key, entry)
      }
      entry.count += 1
      if (entry.count > max) {
        const minutes = Math.ceil((entry.resetAt - now) / 60000)
        return next(new ApiError(429, message || `Terlalu banyak percobaan. Coba lagi dalam ${minutes} menit.`))
      }
    }
    next()
  }
}
