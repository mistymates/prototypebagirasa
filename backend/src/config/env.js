import dotenv from "dotenv"

dotenv.config()

const env = {
  port: Number(process.env.PORT) || 4000,
  nodeEnv: process.env.NODE_ENV || "development",
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:3000",
  supabaseUrl: process.env.SUPABASE_URL || "",
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY || "",
  devAuthBypass: process.env.DEV_AUTH_BYPASS === "true",
  // Admin wajib verifikasi 2 langkah (TOTP). Set ADMIN_REQUIRE_MFA=false hanya untuk debugging.
  adminRequireMfa: process.env.ADMIN_REQUIRE_MFA !== "false",
  devDefaultUserId: process.env.DEV_DEFAULT_USER_ID || "00000000-0000-0000-0000-000000000001",
  devDefaultRole: process.env.DEV_DEFAULT_ROLE || "admin",
}

export function assertSupabaseConfigured() {
  if (!env.supabaseUrl || !env.supabaseServiceKey) {
    throw new Error("SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diisi di backend/.env")
  }
}

export default env
