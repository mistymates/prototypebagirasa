-- Seed profil development (jalankan setelah schema.sql)
-- Ganti UUID jika perlu; harus match DEV_DEFAULT_USER_ID di backend/.env

INSERT INTO public.profiles (id, role, full_name, email, phone, status)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'admin', 'Admin Dev', 'admin@bagirasa.dev', '+62000000001', 'active'),
  ('00000000-0000-0000-0000-000000000002', 'donor', 'John Donor', 'donor@bagirasa.dev', '+62000000002', 'active'),
  ('00000000-0000-0000-0000-000000000003', 'recipient', 'Budi Penerima', 'recipient@bagirasa.dev', '+62000000003', 'active')
ON CONFLICT (id) DO UPDATE SET
  role = EXCLUDED.role,
  full_name = EXCLUDED.full_name;

INSERT INTO public.drivers (name, phone, status)
VALUES
  ('Budi Santoso', '+62 812-1234-5678', 'available'),
  ('Ahmad Hasibuan', '+62 812-9876-5432', 'available')
ON CONFLICT DO NOTHING;
