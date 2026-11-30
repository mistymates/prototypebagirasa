import { ApiError } from "../middleware/errorHandler.js"

export const USERNAME_REGEX = /^[a-z0-9_.]{3,30}$/

// Username yang tidak boleh dipakai (menghindari penyamaran)
const RESERVED = new Set(["admin", "administrator", "root", "bagirasa", "support", "system", "moderator"])

export function normalizeUsername(value) {
  return String(value ?? "").trim().toLowerCase()
}

/** Validasi format; melempar ApiError 400 jika tidak valid. Mengembalikan username ternormalisasi. */
export function assertValidUsername(value) {
  const username = normalizeUsername(value)
  if (!USERNAME_REGEX.test(username)) {
    throw new ApiError(400, "Username harus 3–30 karakter: huruf kecil, angka, titik, atau garis bawah")
  }
  if (RESERVED.has(username)) {
    throw new ApiError(400, "Username ini tidak dapat digunakan")
  }
  return username
}
