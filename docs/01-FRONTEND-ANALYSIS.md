# Analisis Frontend BagiRasa

## Stack

- **Next.js 16** (App Router), React 19, TypeScript
- **UI:** shadcn + Tailwind
- **Data saat ini:** `localStorage` (`bagirasa_donations`) untuk donasi; sisanya mock inline
- **Belum ada:** `app/api/*`, middleware auth, Prisma

## Inventori halaman

| Route | Role | Fungsi | Sumber data |
|-------|------|--------|-------------|
| `/` | Public | Landing | Static |
| `/login`, `/register`, `/forgot-password`, `/logout` | Public | Auth | Mock (TODO backend) |
| `/profile` | User | Profil | State lokal |
| `/donor/dashboard` | Donor | Ringkasan | Mock |
| `/donor/donasi-baru` | Donor | Buat donasi | **localStorage** |
| `/donor/riwayat` | Donor | Riwayat + hapus pending | **localStorage** |
| `/donor/lacakan/[id]` | Donor | Timeline | Mock |
| `/donor/feedback/[id]` | Donor | Umpan balik | Mock |
| `/recipient/dashboard` | Penerima | Ringkasan | Mock |
| `/recipient/donasi-tersedia` | Penerima | Katalog verified | **localStorage** |
| `/recipient/donasi/[id]` | Penerima | Ajukan permohonan | localStorage + mock submit |
| `/recipient/permohonan` | Penerima | Daftar permohonan | Mock |
| `/recipient/konfirmasi/[id]` | Penerima | Konfirmasi terima | Mock |
| `/admin/dashboard` | Admin | KPI + antrian | localStorage counts + mock chart |
| `/admin/verifikasi` | Admin | Verifikasi/tolak | **localStorage** |
| `/admin/distribusi` | Admin | Jadwal driver | localStorage (verified) |
| `/admin/pengguna` | Admin | Manajemen user | Mock |
| `/admin/laporan` | Admin | Laporan | Mock |

## Status enum (domain)

| Entitas | Nilai |
|---------|--------|
| Donasi | `pending`, `verified`, `rejected`, `dikirim`, `diterima` |
| Permohonan | `pending`, `accepted`, `rejected` |
| Distribusi | `pending`, `in-transit`, `delivered` |
| User | `active`, `suspended` |

## Alur bisnis utama

```
Donor POST donasi (pending)
  → Admin PUT verifikasi (verified | rejected)
  → Penerima GET donasi verified + POST permohonan
  → Admin POST distribusi + PUT status (in-transit)
  → Penerima PUT konfirmasi → donasi diterima
```

## Matriks kebutuhan API

Lihat `docs/02-API-SPEC.md` untuk daftar endpoint lengkap.

## Gap localStorage → backend

| Gap | Solusi backend |
|-----|----------------|
| Tidak multi-user | `donor_id` + JWT |
| Foto base64 besar | Supabase Storage |
| Permohonan tidak persist | Tabel `donation_requests` |
| Distribusi tidak nyata | Tabel `distributions` + `drivers` |
| Lacakan statis | `tracking_events` |
| Auth mock | Supabase Auth |
