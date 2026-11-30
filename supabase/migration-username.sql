-- BagiRasa — Migrasi: login dengan username
-- Jalankan sekali di Supabase SQL Editor (aman dijalankan ulang).

-- 1. Kolom username (disimpan huruf kecil)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS username TEXT;

-- 2. Format: 3–30 karakter, huruf kecil, angka, titik, garis bawah
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_username_format;
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_username_format
  CHECK (username IS NULL OR username ~ '^[a-z0-9_.]{3,30}$');

-- 3. Unik tanpa membedakan huruf besar/kecil
CREATE UNIQUE INDEX IF NOT EXISTS profiles_username_unique ON public.profiles (lower(username));

-- 4. Muat ulang schema cache agar kolom baru langsung dikenali API
NOTIFY pgrst, 'reload schema';
