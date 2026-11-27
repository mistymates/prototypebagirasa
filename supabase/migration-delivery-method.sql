-- BagiRasa — Migrasi: metode pengambilan/pengiriman donasi
-- Jalankan sekali di Supabase SQL Editor (aman dijalankan ulang).

-- 1. Kolom baru pada donation_requests
ALTER TABLE public.donation_requests
  ADD COLUMN IF NOT EXISTS delivery_method TEXT NOT NULL DEFAULT 'pickup',
  ADD COLUMN IF NOT EXISTS delivery_address TEXT,
  ADD COLUMN IF NOT EXISTS recipient_phone TEXT,
  ADD COLUMN IF NOT EXISTS delivery_status TEXT NOT NULL DEFAULT 'awaiting_admin',
  ADD COLUMN IF NOT EXISTS delivery_notes TEXT,
  ADD COLUMN IF NOT EXISTS handed_over_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;

-- 2. Constraint nilai yang diizinkan
ALTER TABLE public.donation_requests DROP CONSTRAINT IF EXISTS donation_requests_delivery_method_check;
ALTER TABLE public.donation_requests
  ADD CONSTRAINT donation_requests_delivery_method_check
  CHECK (delivery_method IN ('pickup', 'delivery'));

ALTER TABLE public.donation_requests DROP CONSTRAINT IF EXISTS donation_requests_delivery_status_check;
ALTER TABLE public.donation_requests
  ADD CONSTRAINT donation_requests_delivery_status_check
  CHECK (delivery_status IN (
    'awaiting_admin',   -- Menunggu verifikasi admin
    'awaiting_donor',   -- Disetujui admin, menunggu tindakan donatur
    'ready_for_pickup', -- (pickup) Donatur menyatakan siap diambil
    'picked_up',        -- (pickup) Sudah diambil penerima
    'in_transit',       -- (delivery) Sedang dikirim donatur
    'delivered',        -- (delivery) Sudah dikirim / sampai
    'completed',        -- Penerima mengonfirmasi donasi diterima
    'rejected'          -- Ditolak admin
  ));

-- 3. Selaraskan data lama
UPDATE public.donation_requests SET delivery_status = 'awaiting_donor'
  WHERE status = 'accepted' AND delivery_status = 'awaiting_admin';
UPDATE public.donation_requests SET delivery_status = 'rejected'
  WHERE status = 'rejected' AND delivery_status = 'awaiting_admin';

CREATE INDEX IF NOT EXISTS idx_requests_delivery_status ON public.donation_requests(delivery_status);
CREATE INDEX IF NOT EXISTS idx_requests_donation ON public.donation_requests(donation_id);

-- 4. Realtime untuk tabel permohonan (dilewati jika sudah terdaftar)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'donation_requests'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.donation_requests;
  END IF;
END $$;

-- 5. Muat ulang schema cache PostgREST agar kolom baru langsung dikenali API
NOTIFY pgrst, 'reload schema';
