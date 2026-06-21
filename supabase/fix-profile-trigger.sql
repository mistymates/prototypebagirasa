-- Jalankan sekali di SQL Editor untuk update trigger + perbaiki user yang sudah daftar
-- (ganti email di bagian bawah jika perlu)

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, role, full_name, email, phone, address)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'role', 'donor'),
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    NEW.email,
    NEW.raw_user_meta_data->>'phone',
    NEW.raw_user_meta_data->>'address'
  )
  ON CONFLICT (id) DO UPDATE SET
    role = EXCLUDED.role,
    full_name = EXCLUDED.full_name,
    phone = COALESCE(EXCLUDED.phone, public.profiles.phone),
    address = COALESCE(EXCLUDED.address, public.profiles.address),
    email = EXCLUDED.email;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Sinkronkan profil dari metadata user yang sudah ada (opsional)
UPDATE public.profiles p
SET
  role = COALESCE(u.raw_user_meta_data->>'role', p.role),
  full_name = COALESCE(u.raw_user_meta_data->>'full_name', p.full_name),
  phone = COALESCE(u.raw_user_meta_data->>'phone', p.phone),
  address = COALESCE(u.raw_user_meta_data->>'address', p.address)
FROM auth.users u
WHERE p.id = u.id;
