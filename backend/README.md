# BagiRasa API (Express + Supabase)

## Quick start

```bash
cd backend
cp .env.example .env
# Isi SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY
npm install
npm run dev
```

Health check: http://localhost:4000/api/health

## Contoh request (dev bypass)

```bash
curl http://localhost:4000/api/admin/dashboard \
  -H "X-Dev-Role: admin" \
  -H "X-Dev-User-Id: 00000000-0000-0000-0000-000000000001"
```

## Layer architecture

```
Request → routes → controllers → services → Supabase
```

Lihat `docs/02-API-SPEC.md` untuk daftar endpoint lengkap.
