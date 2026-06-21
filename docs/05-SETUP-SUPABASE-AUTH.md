# Setup Supabase Auth + Storage (Langkah Selanjutnya)

## 1. Supabase Dashboard

1. Buat project di [supabase.com](https://supabase.com)
2. **SQL Editor** → jalankan `supabase/schema.sql`
3. **SQL Editor** → jalankan `supabase/storage-setup.sql`
4. **SQL Editor** → jalankan `supabase/seed-dev.sql` (opsional, untuk dev bypass)

## 2. Auth settings

**Authentication → Providers → Email:**
- Untuk development: matikan **Confirm email** (agar langsung dapat session setelah register)

**Authentication → Users:** buat user manual atau daftar lewat `/register`

## 3. Environment

**`backend/.env`:**
```
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
SUPABASE_ANON_KEY=eyJ...
DEV_AUTH_BYPASS=true
```

**`.env.local` (frontend):**
```
NEXT_PUBLIC_API_URL=http://localhost:4000/api
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
NEXT_PUBLIC_DEV_AUTH_BYPASS=true
```

## 4. Jalankan

```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
npm run dev
```

## 5. Alur uji

1. **Register** di `/register` pilih role donor
2. **Login** → redirect ke dashboard sesuai role
3. **Donor** buat donasi + foto → tersimpan di Storage + DB
4. **Admin** verifikasi di `/admin/verifikasi`
5. **Penerima** lihat donasi → ajukan permohonan
6. **Admin** buat distribusi di `/admin/distribusi`
7. **Penerima** konfirmasi di `/recipient/konfirmasi/[requestId]`
8. **Donor** lacak di `/donor/lacakan/[id]`

## Fitur yang baru ditambahkan

| Fitur | File utama |
|-------|------------|
| Supabase login/register | `lib/auth/session.ts`, `app/login`, `app/register` |
| JWT di axios | `lib/api/client.ts` |
| Upload foto donasi | `backend/src/services/storage.service.js` |
| Profil user | `GET/PATCH /api/auth/me` |
| Lacakan dari API | `app/donor/lacakan/[id]` |
| Konfirmasi penerima | `PUT /api/recipient/requests/:id/confirm` |
| Logout bersih | `app/logout` + `signOut()` |
