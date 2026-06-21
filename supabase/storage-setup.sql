-- Supabase Storage — bucket untuk foto donasi
-- Jalankan di SQL Editor setelah schema.sql
-- Aman di-run ulang (idempotent)

INSERT INTO storage.buckets (id, name, public)
VALUES ('donation-images', 'donation-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read donation images" ON storage.objects;
CREATE POLICY "Public read donation images"
ON storage.objects FOR SELECT
USING (bucket_id = 'donation-images');

DROP POLICY IF EXISTS "Authenticated upload donation images" ON storage.objects;
CREATE POLICY "Authenticated upload donation images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'donation-images');
