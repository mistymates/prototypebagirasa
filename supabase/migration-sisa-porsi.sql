-- BagiRasa — Migrasi: sisa porsi, bukti penyaluran, dan distribusi per penerima
-- Jalankan sekali di Supabase SQL Editor (aman dijalankan ulang).
--
-- Sebelumnya: 1 donasi = 1 penerima.
-- Sekarang  : 1 donasi bisa dibagi ke beberapa penerima. Porsi berkurang saat
--             admin menyetujui permohonan, dan tiap penerima mengunggah bukti.

-- 1. Jumlah porsi pada donasi -------------------------------------------------
ALTER TABLE public.donations
  ADD COLUMN IF NOT EXISTS portions_total INT,
  ADD COLUMN IF NOT EXISTS portions_remaining INT;

-- Isi data lama: ambil angka pertama dari kolom quantity ("20 porsi" -> 20)
UPDATE public.donations
SET portions_total = GREATEST(COALESCE(NULLIF(substring(quantity FROM '[0-9]+'), '')::INT, 1), 1)
WHERE portions_total IS NULL;

-- Donasi lama yang sudah dialokasikan ke penerima dianggap habis
UPDATE public.donations
SET portions_remaining = CASE
  WHEN recipient_id IS NOT NULL OR status IN ('dikirim', 'diterima') THEN 0
  ELSE portions_total
END
WHERE portions_remaining IS NULL;

ALTER TABLE public.donations ALTER COLUMN portions_total SET NOT NULL;
ALTER TABLE public.donations ALTER COLUMN portions_remaining SET NOT NULL;
ALTER TABLE public.donations DROP CONSTRAINT IF EXISTS donations_portions_check;
ALTER TABLE public.donations
  ADD CONSTRAINT donations_portions_check
  CHECK (portions_total >= 1 AND portions_remaining >= 0 AND portions_remaining <= portions_total);

-- 2. Porsi yang diminta + bukti penyaluran pada permohonan --------------------
ALTER TABLE public.donation_requests
  ADD COLUMN IF NOT EXISTS portions_requested INT,
  ADD COLUMN IF NOT EXISTS people_served INT,
  ADD COLUMN IF NOT EXISTS proof_photo_url TEXT,
  ADD COLUMN IF NOT EXISTS proof_status TEXT,
  ADD COLUMN IF NOT EXISTS proof_note TEXT,
  ADD COLUMN IF NOT EXISTS proof_reviewed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS proof_reviewed_by UUID REFERENCES public.profiles(id);

-- Permohonan lama yang disetujui mendapat seluruh porsi donasinya
UPDATE public.donation_requests r
SET portions_requested = CASE WHEN r.status = 'accepted' THEN d.portions_total ELSE 1 END
FROM public.donations d
WHERE d.id = r.donation_id AND r.portions_requested IS NULL;

ALTER TABLE public.donation_requests ALTER COLUMN portions_requested SET DEFAULT 1;
ALTER TABLE public.donation_requests ALTER COLUMN portions_requested SET NOT NULL;
ALTER TABLE public.donation_requests DROP CONSTRAINT IF EXISTS donation_requests_portions_check;
ALTER TABLE public.donation_requests
  ADD CONSTRAINT donation_requests_portions_check CHECK (portions_requested >= 1);

ALTER TABLE public.donation_requests DROP CONSTRAINT IF EXISTS donation_requests_proof_status_check;
ALTER TABLE public.donation_requests
  ADD CONSTRAINT donation_requests_proof_status_check
  CHECK (proof_status IS NULL OR proof_status IN ('pending', 'valid', 'invalid'));

-- 3. Distribusi per permohonan (bukan lagi satu per donasi) --------------------
ALTER TABLE public.distributions DROP CONSTRAINT IF EXISTS distributions_donation_id_key;
CREATE UNIQUE INDEX IF NOT EXISTS distributions_request_id_unique
  ON public.distributions(request_id) WHERE request_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_distributions_donation ON public.distributions(donation_id);

-- 4. Persetujuan permohonan secara atomik --------------------------------------
-- Mengunci baris donasi agar dua persetujuan bersamaan tidak membuat porsi minus.
CREATE OR REPLACE FUNCTION public.approve_donation_request(p_request_id UUID, p_admin_id UUID)
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_request public.donation_requests%ROWTYPE;
  v_donation public.donations%ROWTYPE;
BEGIN
  SELECT * INTO v_request FROM public.donation_requests WHERE id = p_request_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'REQUEST_NOT_FOUND'; END IF;
  IF v_request.status <> 'pending' THEN RAISE EXCEPTION 'REQUEST_NOT_PENDING'; END IF;

  SELECT * INTO v_donation FROM public.donations WHERE id = v_request.donation_id FOR UPDATE;
  IF v_donation.status <> 'verified' THEN RAISE EXCEPTION 'DONATION_UNAVAILABLE'; END IF;
  IF v_donation.portions_remaining < v_request.portions_requested THEN
    RAISE EXCEPTION 'NOT_ENOUGH_PORTIONS';
  END IF;

  UPDATE public.donations
  SET portions_remaining = portions_remaining - v_request.portions_requested
  WHERE id = v_donation.id;

  UPDATE public.donation_requests
  SET status = 'accepted',
      delivery_status = 'awaiting_donor',
      rejection_reason = NULL,
      reviewed_at = NOW(),
      reviewed_by = p_admin_id
  WHERE id = v_request.id;

  RETURN v_donation.portions_remaining - v_request.portions_requested;
END;
$$;

-- Hanya backend (service role) yang boleh memanggil fungsi ini
REVOKE ALL ON FUNCTION public.approve_donation_request(UUID, UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.approve_donation_request(UUID, UUID) TO service_role;

-- 5. Muat ulang schema cache PostgREST agar kolom & fungsi baru langsung dikenali
NOTIFY pgrst, 'reload schema';
