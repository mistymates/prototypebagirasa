"use client"

import type React from "react"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Loader2, MapPin, Heart, Clock, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"
import { useDonations } from "@/lib/hooks/use-donations"
import { recipientApi } from "@/lib/api/recipient"
import { useAuth } from "@/lib/hooks/use-auth"

export default function DonationRequestPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const donationId = Array.isArray(params.id) ? params.id[0] : params.id
  const { donations, ready } = useDonations("recipient")
  const { userRole, userName, profile } = useAuth()
  const stored = donations.find((d) => d.id === donationId)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    reason: "",
    numberOfPeople: "1",
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      await recipientApi.createRequest({
        donationId: donationId!,
        numberOfPeople: Number.parseInt(formData.numberOfPeople, 10) || 1,
        reason: formData.reason,
      })
      router.push("/recipient/permohonan?success=true")
    } catch (err) {
      console.error("Gagal mengajukan permohonan:", err)
    } finally {
      setIsLoading(false)
    }
  }

  if (!ready) {
    return (
      <>
        <Navbar userRole={userRole} userName={userName} />
        <div className="min-h-screen bg-secondary flex items-center justify-center">
          <p className="text-muted-foreground">Memuat...</p>
        </div>
      </>
    )
  }

  if (!stored || stored.status !== "verified") {
    return (
      <>
        <Navbar userRole={userRole} userName={userName} />
        <div className="min-h-screen bg-secondary">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <Link
              href="/recipient/donasi-tersedia"
              className="inline-flex items-center gap-2 text-primary hover:underline mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali
            </Link>
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Donasi tidak tersedia. Hanya donasi yang sudah diverifikasi admin yang dapat diajukan.
              </AlertDescription>
            </Alert>
          </div>
        </div>
      </>
    )
  }

  const donation = {
    id: stored.id,
    foodName: stored.foodName,
    quantity: stored.quantity,
    donor: stored.donor,
    distance: stored.distance ?? stored.location,
    expiry: stored.expiryTime || stored.expiryDate,
    image: stored.image,
  }

  return (
    <>
      <Navbar userRole={userRole} userName={userName} />
      <div className="min-h-screen bg-secondary">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link
            href="/recipient/donasi-tersedia"
            className="inline-flex items-center gap-2 text-primary hover:underline mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali
          </Link>

          <h1 className="text-3xl font-bold text-foreground mb-2">Ajukan Permohonan Donasi</h1>
          <p className="text-muted-foreground mb-8">Isi form untuk mengajukan permohonan donasi makanan</p>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Donation Info */}
            <div className="lg:col-span-1">
              <Card className="sticky top-8">
                <CardHeader>
                  <CardTitle>Detail Donasi</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="w-full h-32 bg-muted rounded-lg overflow-hidden">
                    <img
                      src={donation.image || "/placeholder.svg"}
                      alt={donation.foodName}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div>
                    <h3 className="font-semibold text-lg text-foreground mb-1">{donation.foodName}</h3>
                    <p className="text-sm text-muted-foreground">{donation.donor}</p>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Heart className="w-4 h-4 text-muted-foreground" />
                      <span>{donation.quantity}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      <span>{donation.distance}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-red-500" />
                      <span className="text-red-600 font-medium">Kedaluwarsa dalam {donation.expiry}</span>
                    </div>
                  </div>

                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      Permohonan Anda akan ditinjau oleh admin dalam waktu 5-10 menit.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </div>

            {/* Request Form */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Form Permohonan</CardTitle>
                  <CardDescription>Lengkapi data Anda untuk permohonan ini</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Personal Info */}
                    <div className="space-y-4">
                      <h3 className="font-semibold">Informasi Pribadi</h3>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="name">Nama Lengkap *</Label>
                          <Input id="name" name="name" value={profile?.full_name ?? ""} disabled />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="email">Email *</Label>
                          <Input
                            id="email"
                            name="email"
                            type="email"
                            value={profile?.email ?? ""}
                            disabled
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="phone">Nomor Telepon *</Label>
                        <Input
                          id="phone"
                          name="phone"
                          type="tel"
                          value={profile?.phone ?? ""}
                          disabled
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="location">Alamat Penerima *</Label>
                        <Input
                          id="location"
                          name="location"
                          value={profile?.address ?? ""}
                          disabled
                        />
                      </div>
                    </div>

                    {/* Request Details */}
                    <div className="space-y-4 border-t pt-6">
                      <h3 className="font-semibold">Detail Permohonan</h3>

                      <div className="space-y-2">
                        <Label htmlFor="numberOfPeople">Jumlah Orang yang Akan Dilayani *</Label>
                        <Input
                          id="numberOfPeople"
                          name="numberOfPeople"
                          type="number"
                          min="1"
                          value={formData.numberOfPeople}
                          onChange={handleInputChange}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="reason">Alasan Permohonan *</Label>
                        <Textarea
                          id="reason"
                          name="reason"
                          placeholder="Jelaskan situasi Anda dan mengapa Anda membutuhkan donasi makanan ini..."
                          value={formData.reason}
                          onChange={handleInputChange}
                          rows={4}
                          required
                        />
                        <p className="text-xs text-muted-foreground">
                          Informasi ini akan membantu admin dalam memproses permohonan Anda
                        </p>
                      </div>
                    </div>

                    {/* Confirmation */}
                    <div className="space-y-3 border-t pt-6 bg-secondary p-3 rounded-lg">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input type="checkbox" className="mt-1" defaultChecked required />
                        <span className="text-sm">
                          Saya menyatakan bahwa informasi di atas adalah benar dan saya bersedia menerima donasi ini
                        </span>
                      </label>
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input type="checkbox" defaultChecked required />
                        <span className="text-sm">Saya setuju dengan Syarat & Ketentuan BagiRasa</span>
                      </label>
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-3 pt-6">
                      <Button type="submit" className="flex-1" disabled={isLoading}>
                        {isLoading ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Sedang Mengajukan...
                          </>
                        ) : (
                          "Ajukan Permohonan"
                        )}
                      </Button>

                      <Link href="/recipient/donasi-tersedia" className="flex-1">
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
        </div>
      </div>
    </>
  )
}
