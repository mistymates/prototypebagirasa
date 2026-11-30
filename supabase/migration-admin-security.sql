-- BagiRasa — Migrasi: pengamanan akun admin
-- Jalankan sekali di Supabase SQL Editor (aman dijalankan ulang).

-- 1. Signup publik tidak boleh menghasilkan role admin.
--    Role dari user_metadata hanya diterima jika 'donor' atau 'recipient'.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  requested_role TEXT := NEW.raw_user_meta_data->>'role';
BEGIN
  INSERT INTO public.profiles (id, role, full_name, email, phone, address)
  VALUES (
    NEW.id,
    CASE WHEN requested_role IN ('donor', 'recipient') THEN requested_role ELSE 'donor' END,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    NEW.email,
    NEW.raw_user_meta_data->>'phone',
    NEW.raw_user_meta_data->>'address'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 2. User biasa (anon/authenticated via API) tidak boleh:
--    - membuat profil dengan role admin
--    - mengubah role atau status (suspend) miliknya sendiri
--    Backend (service_role), SQL Editor (postgres) dan Supabase Auth tetap boleh.
CREATE OR REPLACE FUNCTION public.protect_profile_privileges()
RETURNS TRIGGER AS $$
BEGIN
  IF current_user IN ('anon', 'authenticated') THEN
    IF TG_OP = 'INSERT' AND NEW.role = 'admin' THEN
      RAISE EXCEPTION 'Tidak diizinkan membuat profil admin';
    END IF;
    IF TG_OP = 'UPDATE' AND (NEW.role IS DISTINCT FROM OLD.role OR NEW.status IS DISTINCT FROM OLD.status) THEN
      RAISE EXCEPTION 'Tidak diizinkan mengubah role atau status akun';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS protect_profile_privileges ON public.profiles;
CREATE TRIGGER protect_profile_privileges
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_privileges();

-- 3. Cek akun admin yang ada saat ini — pastikan semuanya memang admin sah.
SELECT id, email, full_name, created_at FROM public.profiles WHERE role = 'admin';
