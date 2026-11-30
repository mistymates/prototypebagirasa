/**
 * Membuat akun admin BagiRasa (atau menaikkan akun yang sudah ada menjadi admin).
 * Admin TIDAK bisa dibuat lewat halaman daftar — hanya lewat script ini.
 *
 * Pemakaian (dari folder backend):
 *   npm run create-admin -- <email> <password> "<Nama Lengkap>"
 *
 * Jika email sudah terdaftar, akun tersebut dijadikan admin dan password diganti.
 * Setelah itu login di http://localhost:3000/admin/login lalu daftarkan aplikasi authenticator.
 */
import { getSupabase } from "../src/config/supabase.js"

const [email, password, ...nameParts] = process.argv.slice(2)
const fullName = nameParts.join(" ").trim() || "Administrator"

if (!email || !password) {
  console.error('Pemakaian: npm run create-admin -- <email> <password> "<Nama Lengkap>"')
  process.exit(1)
}
if (password.length < 10) {
  console.error("Password admin minimal 10 karakter.")
  process.exit(1)
}

const supabase = getSupabase()

async function findUserIdByEmail(target) {
  const { data } = await supabase.from("profiles").select("id").eq("email", target).maybeSingle()
  if (data?.id) return data.id
  // Fallback: cari di auth.users (maks 1000 user pertama)
  const { data: list } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 })
  return list?.users?.find((u) => u.email?.toLowerCase() === target.toLowerCase())?.id ?? null
}

let userId = await findUserIdByEmail(email)

if (userId) {
  const { error } = await supabase.auth.admin.updateUserById(userId, { password, email_confirm: true })
  if (error) throw new Error(error.message)
  console.log(`Akun ${email} sudah ada — password diperbarui dan dijadikan admin.`)
} else {
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  })
  if (error) throw new Error(error.message)
  userId = data.user.id
  console.log(`Akun ${email} dibuat.`)
}

const { error: profileError } = await supabase.from("profiles").upsert({
  id: userId,
  role: "admin",
  full_name: fullName,
  email,
  status: "active",
  updated_at: new Date().toISOString(),
})
if (profileError) throw new Error(profileError.message)

console.log(`✓ ${email} sekarang berstatus admin.`)
console.log("  Login di /admin/login, lalu scan QR code dengan Google Authenticator / Authy.")
