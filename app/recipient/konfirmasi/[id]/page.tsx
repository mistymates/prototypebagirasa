"use client"

import type React from "react"

import { useState, useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Loader2, Star, Camera, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"
import { recipientApi } from "@/lib/api/recipient"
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!requestId) return
    setIsLoading(true)
    setError("")

    try {
      await recipientApi.confirmByRequest(requestId, {
        rating,
        review,
        photoUrl: photoPreview || undefined,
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

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-daun mb-2">Konfirmasi Penerimaan</h1>
          <p className="text-muted-foreground mb-8">Konfirmasi bahwa Anda telah menerima donasi makanan</p>

          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Detail Penerimaan</CardTitle>
              <CardDescription>Lengkapi form ini setelah menerima donasi</CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-3">
                  <Label>Foto Makanan yang Diterima *</Label>
                  <div
                    className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:bg-secondary transition"
                    onClick={() => fileRef.current?.click()}
                  >
                    <Camera className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                    <p className="font-medium text-foreground mb-1">
                      {photoPreview ? "Foto berhasil diunggah ✓" : "Klik untuk mengambil foto"}
                    </p>
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (!file) return
                        const reader = new FileReader()
                        reader.onloadend = () => setPhotoPreview(reader.result as string)
                        reader.readAsDataURL(file)
                      }}
                    />
                  </div>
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
                      "Konfirmasi Penerimaan"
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
