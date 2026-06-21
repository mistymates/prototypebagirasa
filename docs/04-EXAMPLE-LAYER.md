# Contoh Implementasi Layer (Verifikasi Donasi)

## 1. Route — `backend/src/routes/admin.routes.js`

```javascript
router.put("/donations/:id/verify", asyncHandler(admin.verifyDonation))
```

## 2. Controller — `backend/src/controllers/admin.controller.js`

```javascript
export async function verifyDonation(req, res) {
  const { approved, rejectionReason } = req.body
  const data = await donationService.verifyDonation(req.params.id, {
    approved,
    rejectionReason,
  })
  res.json({ success: true, data })
}
```

## 3. Service — `backend/src/services/donation.service.js`

```javascript
export async function verifyDonation(id, { approved, rejectionReason }) {
  const supabase = getSupabase()
  const updates = approved
    ? { status: "verified", verified_at: new Date().toISOString() }
    : { status: "rejected", rejected_at: new Date().toISOString(), rejection_reason: rejectionReason }

  const { data, error } = await supabase
    .from("donations")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single()

  if (error) throw new ApiError(500, error.message)
  return mapDonation(data, ...)
}
```

## 4. Frontend axios — `lib/api/admin.ts`

```typescript
verifyDonation: (id, body) =>
  apiClient.put(`/admin/donations/${id}/verify`, body),
```

## 5. Hook — `lib/hooks/use-donations.ts`

```typescript
await adminApi.verifyDonation(id, { approved: status === "verified", rejectionReason })
```
