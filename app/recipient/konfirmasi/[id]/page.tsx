"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Loader2, Star, Camera } from "lucide-react"
import Link from "next/link"

export default function ConfirmationPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [rating, setRating] = useState(0)
  const [review, setReview] = useState("")
  const [photoTaken, setPhotoTaken] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500))
      router.push("/recipient/dashboard?confirmationSuccess=true")
    } catch (err) {
      console.error("Error:", err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <Navbar userRole="recipient" userName="Budi Santoso" />
      <div className="min-h-screen bg-secondary">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link
            href="/recipient/permohonan"
            className="inline-flex items-center gap-2 text-primary hover:underline mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali
          </Link>

          <h1 className="text-3xl font-bold text-foreground mb-2">Konfirmasi Penerimaan</h1>
          <p className="text-muted-foreground mb-8">Konfirmasi bahwa Anda telah menerima donasi makanan</p>

          <Card>
            <CardHeader>
              <CardTitle>Detail Penerimaan</CardTitle>
              <CardDescription>Lengkapi form ini setelah menerima donasi</CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Photo */}
                <div className="space-y-3">
                  <Label>Foto Makanan yang Diterima *</Label>
                  <div className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:bg-secondary transition">
                    <Camera className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                    <p className="font-medium text-foreground mb-1">
                      {photoTaken ? "Foto berhasil diambil ✓" : "Klik untuk mengambil foto"}
                    </p>
                    <p className="text-xs text-muted-foreground">Ambil foto makanan yang Anda terima</p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files?.length) {
                          setPhotoTaken(true)
                        }
                      }}
                      className="hidden"
                    />
                  </div>
                </div>

                {/* Condition Rating */}
                <div className="space-y-3">
                  <Label>Rating Kualitas Makanan *</Label>
                  <p className="text-sm text-muted-foreground">Bagaimana kualitas makanan yang Anda terima?</p>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="focus:outline-none transition"
                      >
                        <Star
                          className={`w-8 h-8 ${
                            star <= rating ? "fill-primary text-primary" : "text-muted-foreground"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Review */}
                <div className="space-y-2">
                  <Label htmlFor="review">Review Donasi (Opsional)</Label>
                  <Textarea
                    id="review"
                    placeholder="Bagikan pengalaman Anda menerima donasi ini..."
                    value={review}
                    onChange={(e) => setReview(e.target.value)}
                    rows={4}
                  />
                </div>

                {/* Confirmation */}
                <div className="space-y-3 border-t pt-6 bg-secondary p-3 rounded-lg">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input type="checkbox" defaultChecked required />
                    <span className="text-sm">
                      Saya menyatakan bahwa makanan yang saya terima sesuai dengan deskripsi donasi
                    </span>
                  </label>
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input type="checkbox" defaultChecked required />
                    <span className="text-sm">Makanan yang saya terima dalam kondisi layak konsumsi</span>
                  </label>
                </div>

                {/* Buttons */}
                <div className="flex gap-3 pt-6">
                  <Button type="submit" className="flex-1" disabled={isLoading || !photoTaken || rating === 0}>
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Sedang Memproses...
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
