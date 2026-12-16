"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Loader2, MapPin, Heart, Clock, AlertCircle, Store, Truck, Phone } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"
import { useDonations } from "@/lib/hooks/use-donations"
import { recipientApi } from "@/lib/api/recipient"
import { useAuth } from "@/lib/hooks/use-auth"
import { DELIVERY_METHOD_INFO, type DeliveryMethod } from "@/lib/donations/delivery"

export default function DonationRequestPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const donationId = Array.isArray(params.id) ? params.id[0] : params.id
  const { donations, ready } = useDonations("recipient")
  const { userRole, userName, profile } = useAuth()
  const stored = donations.find((d) => d.id === donationId)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [formData, setFormData] = useState({
    reason: "",
    numberOfPeople: "1",
    portionsRequested: "1",
    deliveryAddress: "",
    deliveryNotes: "",
  })
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>("pickup")

  // Prefill alamat penerima dari profil
  useEffect(() => {
    if (profile?.address) {
      setFormData((prev) => (prev.deliveryAddress ? prev : { ...prev, deliveryAddress: profile.address ?? "" }))
    }
  }, [profile?.address])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    const remaining = stored?.portionsRemaining ?? 1
    const portions = Number(formData.portionsRequested)
    if (!Number.isInteger(portions) || portions < 1 || portions > remaining) {
      setError(`Jumlah yang diminta harus antara 1 dan ${remaining}.`)
      return
    }

    if (deliveryMethod === "delivery" && !formData.deliveryAddress.trim()) {
      setError("Alamat Penerima wajib diisi jika memilih metode Dikirim oleh Donatur.")
      return
    }

    setIsLoading(true)
    try {
      await recipientApi.createRequest({
        donationId: donationId!,
        numberOfPeople: Number.parseInt(formData.numberOfPeople, 10) || 1,
        portionsRequested: portions,
        reason: formData.reason,
        deliveryMethod,
        deliveryAddress: formData.deliveryAddress.trim() || undefined,
        deliveryNotes: formData.deliveryNotes.trim() || undefined,
      })
      router.push("/recipient/permohonan?success=true")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengajukan permohonan")
    } finally {
      setIsLoading(false)
    }
  }

  if (!ready) {
    return (
      <>
        <Navbar userRole={userRole} userName={userName} />
        <div className="min-h-screen app-canvas flex items-center justify-center">
          <p className="text-muted-foreground">Memuat...</p>
        </div>
      </>
    )
  }

  if (!stored || stored.status !== "verified" || (stored.portionsRemaining ?? 1) <= 0) {
    return (
      <>
        <Navbar userRole={userRole} userName={userName} />
        <div className="min-h-screen app-canvas">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <Link
              href="/recipient/donasi-tersedia"
              className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card px-3.5 py-1.5 text-sm font-medium text-daun shadow-sm transition hover:border-sage mb-5"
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
    unit: stored.quantityUnit || "porsi",
    remaining: stored.portionsRemaining ?? 1,
    total: stored.portionsTotal ?? stored.portionsRemaining ?? 1,
    donor: stored.donor,
    distance: stored.distance ?? stored.location,
    expiry: stored.expiryTime || stored.expiryDate,
    image: stored.image,
    address: [stored.location, stored.city].filter(Boolean).join(", "),
    contact: [stored.contactPerson, stored.phone].filter(Boolean).join(" • "),
  }

  const methodOptions: { value: DeliveryMethod; icon: typeof Store; description: string }[] = [
    {
      value: "pickup",
      icon: Store,
      description: "Anda datang mengambil donasi langsung ke alamat donatur.",
    },
    {
      value: "delivery",
      icon: Truck,
      description: "Donatur mengirimkan donasi ke Alamat Penerima yang Anda isi di form ini.",
    },
  ]

  return (
    <>
      <Navbar userRole={userRole} userName={userName} />
      <div className="min-h-screen app-canvas">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link
            href="/recipient/donasi-tersedia"
            className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card px-3.5 py-1.5 text-sm font-medium text-daun shadow-sm transition hover:border-sage mb-5"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali
          </Link>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-daun mb-2">Ajukan Permohonan Donasi</h1>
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
                      <span>
                        <span className="font-semibold text-daun">
                          Sisa {donation.remaining} {donation.unit}
                        </span>{" "}
                        dari {donation.total}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      <span>{donation.distance}</span>
                    </div>
                    {donation.address && (
                      <div className="flex items-start gap-2">
                        <Store className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <span>
                          <span className="text-muted-foreground">Alamat donatur:</span> {donation.address}
                        </span>
                      </div>
                    )}
                    {donation.contact && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <span>{donation.contact}</span>
                      </div>
                    )}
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
                    {error && (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>
                    )}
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
                        <Label htmlFor="deliveryAddress">
                          Alamat Penerima {deliveryMethod === "delivery" ? "*" : "(opsional)"}
                        </Label>
                        <Input
                          id="deliveryAddress"
                          name="deliveryAddress"
                          placeholder="Jalan, nomor rumah, kelurahan, kota"
                          value={formData.deliveryAddress}
                          onChange={handleInputChange}
                          required={deliveryMethod === "delivery"}
                        />
                        <p className="text-xs text-muted-foreground">
                          Terisi otomatis dari profil. Wajib diisi jika memilih Dikirim oleh Donatur.
                        </p>
                      </div>
                    </div>

                    {/* Delivery Method */}
                    <div className="space-y-4 border-t pt-6">
                      <h3 className="font-semibold">Metode Pengambilan Donasi *</h3>
                      <div role="radiogroup" className="grid md:grid-cols-2 gap-3">
                        {methodOptions.map((opt) => {
                          const Icon = opt.icon
                          const selected = deliveryMethod === opt.value
                          return (
                            <label
                              key={opt.value}
                              className={`flex gap-3 p-4 rounded-lg border-2 cursor-pointer transition ${
                                selected ? "border-primary bg-primary/5" : "border-border hover:bg-secondary"
                              }`}
                            >
                              <input
                                type="radio"
                                name="deliveryMethod"
                                value={opt.value}
                                checked={selected}
                                onChange={() => setDeliveryMethod(opt.value)}
                                className="mt-1 accent-primary"
                              />
                              <div className="space-y-1">
                                <p className="font-medium flex items-center gap-2">
                                  <Icon className="w-4 h-4" />
                                  {DELIVERY_METHOD_INFO[opt.value].label}
                                </p>
                                <p className="text-xs text-muted-foreground">{opt.description}</p>
                              </div>
                            </label>
                          )
                        })}
                      </div>

                      {deliveryMethod === "pickup" ? (
                        <div className="p-3 rounded-lg bg-secondary text-sm space-y-1">
                          <p className="font-medium flex items-center gap-2">
                            <Store className="w-4 h-4" /> Lokasi pengambilan
                          </p>
                          <p className="text-muted-foreground">{donation.address || "Alamat donatur belum tersedia"}</p>
                          {donation.contact && <p className="text-muted-foreground">Kontak: {donation.contact}</p>}
                        </div>
                      ) : (
                        <div className="p-3 rounded-lg bg-secondary text-sm space-y-1">
                          <p className="font-medium flex items-center gap-2">
                            <Truck className="w-4 h-4" /> Dikirim ke
                          </p>
                          <p className="text-muted-foreground">
                            {formData.deliveryAddress.trim() || "Isi Alamat Penerima di atas"}
                          </p>
                          {profile?.phone && <p className="text-muted-foreground">Telepon: {profile.phone}</p>}
                        </div>
                      )}

                      <div className="space-y-2">
                        <Label htmlFor="deliveryNotes">Catatan Pengambilan/Pengiriman (opsional)</Label>
                        <Input
                          id="deliveryNotes"
                          name="deliveryNotes"
                          placeholder="Misal: patokan rumah, jam yang memungkinkan"
                          value={formData.deliveryNotes}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>

                    {/* Request Details */}
                    <div className="space-y-4 border-t pt-6">
                      <h3 className="font-semibold">Detail Permohonan</h3>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="portionsRequested">Jumlah yang Diminta ({donation.unit}) *</Label>
                          <Input
                            id="portionsRequested"
                            name="portionsRequested"
                            type="number"
                            inputMode="numeric"
                            min="1"
                            max={donation.remaining}
                            step="1"
                            value={formData.portionsRequested}
                            onChange={handleInputChange}
                            required
                          />
                          <p className="text-xs text-muted-foreground">
                            Maksimal {donation.remaining} {donation.unit}. Minta secukupnya agar penerima lain juga
                            kebagian.
                          </p>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="numberOfPeople">Jumlah Orang yang Akan Dilayani *</Label>
                          <Input
                            id="numberOfPeople"
                            name="numberOfPeople"
                            type="number"
                            inputMode="numeric"
                            min="1"
                            value={formData.numberOfPeople}
                            onChange={handleInputChange}
                            required
                          />
                          <p className="text-xs text-muted-foreground">
                            Setelah diterima, Anda wajib mengunggah foto bukti penyaluran.
                          </p>
                        </div>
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
