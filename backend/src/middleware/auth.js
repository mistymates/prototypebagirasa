import env from "../config/env.js"
import { getSupabase, isSupabaseConfigured } from "../config/supabase.js"
import { ApiError } from "./errorHandler.js"

/**
 * JWT Bearer (Supabase) jika ada token.
 * Fallback dev headers hanya jika DEV_AUTH_BYPASS=true dan tidak ada Bearer valid.
 */
export async function authenticate(req, _res, next) {
  try {
    const authHeader = req.headers.authorization

    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.slice(7)

      if (token === "dev-token" && env.devAuthBypass) {
        req.user = buildDevUser(req)
        return next()
      }

      if (!isSupabaseConfigured()) {
        throw new ApiError(503, "Supabase belum dikonfigurasi")
      }

      const supabase = getSupabase()
      const { data, error } = await supabase.auth.getUser(token)
      if (error || !data.user) {
        throw new ApiError(401, "Token tidak valid")
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .single()

      req.user = {
        id: data.user.id,
        email: data.user.email,
        // Role hanya dari tabel profiles — user_metadata bisa diisi sendiri oleh user
        role: profile?.role || "donor",
        profile,
        // "google" untuk akun yang dibuat lewat login Google, "email" untuk akun biasa
        provider: data.user.app_metadata?.provider || "email",
        // Token sudah divalidasi getUser() di atas, jadi klaim aal aman dibaca
        aal: readJwtClaim(token, "aal") || "aal1",
      }
      return next()
    }

    if (env.devAuthBypass) {
      req.user = buildDevUser(req)
      return next()
    }

    throw new ApiError(401, "Token autentikasi diperlukan")
  } catch (err) {
    next(err)
  }
}

function buildDevUser(req) {
  return {
    id: req.headers["x-dev-user-id"] || env.devDefaultUserId,
    role: req.headers["x-dev-role"] || env.devDefaultRole,
    email: "dev@bagirasa.local",
    isDev: true,
  }
}

function readJwtClaim(token, claim) {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"))
    return payload?.[claim]
  } catch {
    return undefined
  }
}
