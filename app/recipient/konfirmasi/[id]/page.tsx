"use client"

import type React from "react"

import { useEffect, useState, useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Loader2, Star, Camera, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"
import { recipientApi, type DonationRequest } from "@/lib/api/recipient"
import { compressImage } from "@/lib/image"
import { useAuth } from "@/lib/hooks/use-auth"

export default function ConfirmationPage() {
  const params = useParams<{ id: string }>()
  const requestId = Array.isArray(params.id) ? params.id[0] : params.id
  const router = useRouter()
  const { userRole, userName } = useAuth()
  const fileRef = useRef<HTMLInputElement>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [rating, setRating] = useState(0)
  const [review, setReview] = useState("")
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [peopleServed, setPeopleServed] = useState("")
  const [request, setRequest] = useState<DonationRequest | null>(null)

  // Ambil detail permohonan untuk menampilkan porsi yang diterima
  useEffect(() => {
    if (!requestId) return
    recipientApi
      .listRequests()
      .then((res) => {
        const found = (res.data.data ?? []).find((r) => r.id === requestId) ?? null
        setRequest(found)
        if (found?.numberOfPeople) setPeopleServed(String(found.numberOfPeople))
      })
      .catch(() => {})
  }, [requestId])

  const handlePhoto = async (file?: File) => {
    if (!file) return
    setError("")
    try {
      setPhotoPreview(await compressImage(file))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Foto tidak dapat diproses")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!requestId) return
    const served = Number(peopleServed)
    if (!photoPreview) {
      setError("Unggah foto bukti penyaluran terlebih dahulu.")
      return
    }
    if (!Number.isInteger(served) || served < 1) {
      setError("Isi jumlah orang yang benar-benar dilayani (minimal 1).")
      return
    }
    setIsLoading(true)
    setError("")

    try {
      await recipientApi.confirmByRequest(requestId, {
        rating,
        review,
        photoUrl: photoPreview,
        peopleServed: served,
      })
      router.push("/recipient/riwayat?success=true")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengonfirmasi penerimaan")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <Navbar userRole={userRole} userName={userName} />
      <div className="min-h-screen app-canvas">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link
            href="/recipient/permohonan"
            className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card px-3.5 py-1.5 text-sm font-medium text-daun shadow-sm transition hover:border-sage mb-5"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali
          </Link>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-daun mb-2">Konfirmasi & Bukti Penyaluran</h1>
          <p className="text-muted-foreground mb-8">
            {request
              ? `${request.foodName} · ${request.portionsRequested} ${request.quantityUnit || "porsi"} dari ${request.donor}`
              : "Konfirmasi bahwa donasi sudah Anda terima dan salurkan"}
          </p>

          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Bukti penyaluran</CardTitle>
              <CardDescription>
                Foto ini dilihat oleh admin dan donatur sebagai bukti bahwa makanan sampai ke orang yang membutuhkan.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-3">
                  <Label>Foto Bukti Penyaluran *</Label>
                  <p className="text-sm text-muted-foreground">
                    Foto saat makanan dibagikan atau diterima oleh orang-orang yang Anda layani.
                  </p>
                  <button
                    type="button"
                    className="block w-full overflow-hidden rounded-2xl border-2 border-dashed border-border text-center transition hover:border-sage hover:bg-sage-soft/40"
                    onClick={() => fileRef.current?.click()}
                  >
                    {photoPreview ? (
                      <span className="relative block">
                        <img src={photoPreview} alt="Pratinjau bukti penyaluran" className="max-h-80 w-full object-cover" />
                        <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-daun/85 px-3 py-1 text-sm font-medium text-white">
                          Ganti foto
                        </span>
                      </span>
                    ) : (
                      <span className="block p-8">
                        <Camera className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                        <span className="block font-medium text-foreground">Ambil atau pilih foto</span>
                      </span>
                    )}
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={(e) => handlePhoto(e.target.files?.[0])}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="peopleServed">Jumlah Orang yang Benar-benar Dilayani *</Label>
                  <Input
                    id="peopleServed"
                    type="number"
                    inputMode="numeric"
                    min="1"
                    step="1"
                    value={peopleServed}
                    onChange={(e) => setPeopleServed(e.target.value)}
                    required
                  />
                  {request?.numberOfPeople ? (
                    <p className="text-xs text-muted-foreground">
                      Saat mengajukan, Anda menulis {request.numberOfPeople} orang. Isi jumlah sebenarnya.
                    </p>
                  ) : null}
                </div>

                <div className="space-y-3">
                  <Label>Rating Kualitas Makanan *</Label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button key={star} type="button" onClick={() => setRating(star)} className="focus:outline-none">
                        <Star
                          className={`w-8 h-8 ${
                            star <= rating ? "fill-primary text-primary" : "text-muted-foreground"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="review">Review Donasi (Opsional)</Label>
                  <Textarea
                    id="review"
                    placeholder="Bagikan pengalaman Anda..."
                    value={review}
                    onChange={(e) => setReview(e.target.value)}
                    rows={4}
                  />
                </div>

                <div className="space-y-3 border-t pt-6 bg-secondary p-3 rounded-lg">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input type="checkbox" defaultChecked required />
                    <span className="text-sm">Makanan sesuai deskripsi donasi</span>
                  </label>
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input type="checkbox" defaultChecked required />
                    <span className="text-sm">Makanan layak konsumsi</span>
                  </label>
                </div>

                <div className="flex gap-3 pt-6">
                  <Button type="submit" className="flex-1" disabled={isLoading || !photoPreview || rating === 0}>
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Memproses...
                      </>
                    ) : (
                      "Kirim bukti & selesaikan"
                    )}
                  </Button>
                  <Link href="/recipient/permohonan" className="flex-1">
                    <Button type="button" variant="outline" className="w-full bg-transparent" disabled={isLoading}>
                      Batal
                    </Button>
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
