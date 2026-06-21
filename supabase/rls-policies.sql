-- Jalankan di SQL Editor SETELAH schema.sql
-- Memperbaiki error: "violates row-level security policy for table profiles"

-- ========== PROFILES ==========
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_select_authenticated" ON public.profiles;

CREATE POLICY "profiles_select_own"
ON public.profiles FOR SELECT
TO authenticated
USING (auth.uid() = id);

CREATE POLICY "profiles_insert_own"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update_own"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Baca profil lain (untuk tampilkan nama donatur di katalog)
CREATE POLICY "profiles_select_authenticated"
ON public.profiles FOR SELECT
TO authenticated
USING (true);

-- ========== DONATIONS ==========
DROP POLICY IF EXISTS "donations_select_all_authenticated" ON public.donations;
DROP POLICY IF EXISTS "donations_insert_own" ON public.donations;
DROP POLICY IF EXISTS "donations_update_own_pending" ON public.donations;
DROP POLICY IF EXISTS "donations_delete_own_pending" ON public.donations;

CREATE POLICY "donations_select_all_authenticated"
ON public.donations FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "donations_insert_own"
ON public.donations FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = donor_id);

CREATE POLICY "donations_update_own_pending"
ON public.donations FOR UPDATE
TO authenticated
USING (auth.uid() = donor_id AND status = 'pending');

CREATE POLICY "donations_delete_own_pending"
ON public.donations FOR DELETE
TO authenticated
USING (auth.uid() = donor_id AND status = 'pending');

-- ========== DONATION REQUESTS ==========
DROP POLICY IF EXISTS "requests_select_own" ON public.donation_requests;
DROP POLICY IF EXISTS "requests_insert_own" ON public.donation_requests;

CREATE POLICY "requests_select_own"
ON public.donation_requests FOR SELECT
TO authenticated
USING (auth.uid() = recipient_id);

CREATE POLICY "requests_insert_own"
ON public.donation_requests FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = recipient_id);
