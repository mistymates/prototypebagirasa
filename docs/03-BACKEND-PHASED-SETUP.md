# Panduan Setup Backend Bertahap

## Struktur folder final

```
prototypebagirasa/
├── app/                    # Next.js frontend
├── lib/
│   └── api/                # axios clients
├── backend/
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── index.js
│       ├── app.js
│       ├── config/
│       │   ├── env.js
│       │   └── supabase.js
│       ├── middleware/
│       │   ├── auth.js
│       │   ├── requireRole.js
│       │   └── errorHandler.js
│       ├── routes/
│       │   ├── index.js
│       │   ├── admin.routes.js
│       │   ├── donor.routes.js
│       │   └── recipient.routes.js
│       ├── controllers/
│       │   ├── admin.controller.js
│       │   ├── donor.controller.js
│       │   └── recipient.controller.js
│       ├── services/
│       │   ├── donation.service.js
│       │   ├── distribution.service.js
│       │   ├── report.service.js
│       │   └── request.service.js
│       └── utils/
│           ├── mappers.js
│           └── asyncHandler.js
├── supabase/
│   └── schema.sql
└── docs/
```

## Urutan file yang harus dibuat (agar backend jalan)

### Fase 1 — Skeleton (server hidup)

1. `backend/package.json`
2. `backend/.env` (copy dari `.env.example`)
3. `backend/src/config/env.js`
4. `backend/src/app.js`
5. `backend/src/index.js`

→ `npm install` + `npm run dev` → `GET /api/health` OK

### Fase 2 — Database

6. Buat project Supabase
7. Jalankan `supabase/schema.sql`
8. `backend/src/config/supabase.js`
9. Isi `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`

### Fase 3 — Donasi (inti)

10. `utils/mappers.js`, `utils/asyncHandler.js`
11. `services/donation.service.js`
12. `controllers/donor.controller.js` + `admin.controller.js` (verify)
13. `routes/donor.routes.js`, `admin.routes.js` (subset)
14. `middleware/auth.js`, `requireRole.js`, `errorHandler.js`

### Fase 4 — Distribusi & penerima

15. `services/distribution.service.js`, `request.service.js`
16. `controllers/recipient.controller.js`
17. `routes/recipient.routes.js`

### Fase 5 — Laporan & frontend

18. `services/report.service.js`
19. `lib/api/*` di frontend + ganti localStorage

## Environment

**Backend `.env`:**
```
PORT=4000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_ANON_KEY=
DEV_AUTH_BYPASS=true
```

**Frontend `.env.local`:**
```
NEXT_PUBLIC_API_URL=http://localhost:4000/api
NEXT_PUBLIC_DEV_USER_ID=00000000-0000-0000-0000-000000000001
NEXT_PUBLIC_DEV_ROLE=admin
```

Untuk development tanpa login Supabase, set header dev di axios (lihat `lib/api/client.ts`).
