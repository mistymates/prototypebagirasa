# REST API Specification — BagiRasa

Base URL: `http://localhost:4000/api`

Auth: `Authorization: Bearer <supabase_jwt>`

Dev bypass (hanya development): header `X-Dev-User-Id`, `X-Dev-Role` (`donor`|`recipient`|`admin`)

---

## Admin

| Method | Path | Deskripsi |
|--------|------|-----------|
| GET | `/admin/dashboard` | Ringkasan KPI |
| GET | `/admin/donations` | Daftar donasi (`?status=&search=`) |
| PUT | `/admin/donations/:id/verify` | Verifikasi `{ approved, rejectionReason? }` |
| GET | `/admin/distributions` | Daftar distribusi |
| POST | `/admin/distributions` | Buat distribusi |
| PUT | `/admin/distributions/:id` | Update status / driver |
| GET | `/admin/reports` | Laporan agregat |
| GET | `/admin/users` | Daftar pengguna |
| PATCH | `/admin/users/:id` | Suspend/aktifkan |

## Donor

| Method | Path | Deskripsi |
|--------|------|-----------|
| GET | `/donor/donations` | Donasi milik donor |
| POST | `/donor/donations` | Buat donasi |
| GET | `/donor/donations/:id` | Detail + tracking |
| PATCH | `/donor/donations/:id` | Edit (pending) |
| DELETE | `/donor/donations/:id` | Hapus (pending) |

## Penerima (Recipient)

| Method | Path | Deskripsi |
|--------|------|-----------|
| GET | `/recipient/donations` | Donasi verified |
| GET | `/recipient/donations/:id` | Detail |
| POST | `/recipient/requests` | Ajukan permohonan |
| GET | `/recipient/requests` | Daftar permohonan |
| GET | `/recipient/distributions` | Distribusi penerima |
| GET | `/recipient/distributions/:id` | Detail distribusi |
| PUT | `/recipient/distributions/:id/confirm` | Konfirmasi penerimaan |

## Auth / Profile

| Method | Path | Deskripsi |
|--------|------|-----------|
| GET | `/auth/me` | Profil user login |
| PATCH | `/auth/me` | Update profil |
