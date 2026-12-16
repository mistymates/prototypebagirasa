"use client"

import type React from "react"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { AlertCircle, Loader2, ArrowLeft, Upload, X } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"
import { donorApi } from "@/lib/api/donor"
import { CATEGORY_LABELS } from "@/lib/donations/types"
import { useAuth } from "@/lib/hooks/use-auth"

export default function DonasiBaruPage() {
  const router = useRouter()
  const { userRole, userName } = useAuth()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [preview, setPreview] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string>("")

  const [formData, setFormData] = useState({
    foodName: "",
    category: "cooked",
    description: "",
    quantity: "",
    quantityUnit: "porsi",
    expiryDate: "",
    expiryTime: "",
    location: "",
    city: "",
    notes: "",
    contactPerson: "",
    phone: "",
  })

  const categories = ["cooked", "raw", "packaged", "frozen"]
  // Satuan yang bisa dihitung utuh, karena donasi dibagi per satuan ke beberapa penerima
  const units = ["porsi", "bungkus", "kotak", "dus", "kantong", "kg", "liter"]

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setError("")
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!file.type.startsWith("image/")) {
        setError("File harus berupa gambar")
        return
      }
      if (file.size > 5 * 1024 * 1024) {
        setError("Ukuran file maksimal 5MB")
        return
      }

      setFileName(file.name)
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result as string)
        setError("")
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveFile = () => {
    setPreview(null)
    setFileName("")
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const validateForm = () => {
    if (!formData.foodName.trim()) {
      setError("Nama makanan harus diisi")
      return false
    }
    const qty = Number(formData.quantity)
    if (!formData.quantity || !Number.isInteger(qty) || qty < 1) {
      setError("Jumlah makanan harus berupa angka bulat minimal 1")
      return false
    }
    if (!formData.expiryDate) {
      setError("Tanggal kedaluwarsa harus diisi")
      return false
    }
    if (!preview) {
      setError("Foto makanan harus diunggah")
      return false
    }
    if (!formData.location.trim()) {
      setError("Lokasi pickup harus diisi")
      return false
    }
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    setIsLoading(true)

    try {
      const locationLabel = [formData.location, formData.city].filter(Boolean).join(", ")

      const payload = {
        foodName: formData.foodName.trim(),
        quantity: `${formData.quantity} ${formData.quantityUnit}`,
        quantityUnit: formData.quantityUnit,
        portions: Number(formData.quantity),
        category: CATEGORY_LABELS[formData.category] ?? formData.category,
        description: formData.description,
        expiryDate: formData.expiryDate,
        expiryTime: formData.expiryTime,
        location: locationLabel,
        city: formData.city,
        image: preview!,
        notes: formData.notes,
        contactPerson: formData.contactPerson,
        phone: formData.phone,
      }

      await donorApi.createDonation(payload)
      router.push("/donor/riwayat?success=true")
    } catch (err) {
      setError("Gagal menambahkan donasi. Silakan coba lagi.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <Navbar userRole={userRole} userName={userName} />
      <div className="min-h-screen app-canvas">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <Link href="/donor/dashboard" className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card px-3.5 py-1.5 text-sm font-medium text-daun shadow-sm transition hover:border-sage mb-5">
              <ArrowLeft className="w-4 h-4" />
              Kembali
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-daun">Donasi Makanan Baru</h1>
            <p className="text-muted-foreground">Isi form untuk membuat donasi makanan baru</p>
          </div>

          <Card>
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {/* Food Info Section */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">Informasi Makanan</h3>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="foodName">Nama Makanan *</Label>
                      <Input
                        id="foodName"
                        name="foodName"
                        placeholder="cth: Nasi Goreng, Soto Ayam"
                        value={formData.foodName}
                        onChange={handleInputChange}
                        disabled={isLoading}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="category">Kategori *</Label>
                      <select
                        id="category"
                        name="category"
                        value={formData.category}
                        onChange={handleInputChange}
                        disabled={isLoading}
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground"
                      >
                        <option value="cooked">Makanan Masak</option>
                        <option value="raw">Makanan Mentah</option>
                        <option value="packaged">Makanan Kemasan</option>
                        <option value="frozen">Makanan Beku</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Deskripsi Makanan</Label>
                    <Textarea
                      id="description"
                      name="description"
                      placeholder="Jelaskan komposisi, bahan utama, atau kondisi makanan..."
                      value={formData.description}
                      onChange={handleInputChange}
                      disabled={isLoading}
                      rows={3}
                    />
                  </div>

                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="quantity">Jumlah *</Label>
                      <Input
                        id="quantity"
                        name="quantity"
                        type="number"
                        min="1"
                        step="1"
                        inputMode="numeric"
                        placeholder="cth: 20"
                        value={formData.quantity}
                        onChange={handleInputChange}
                        disabled={isLoading}
                        required
                      />
                      <p className="text-xs text-muted-foreground">Bisa dibagi ke beberapa penerima.</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="quantityUnit">Satuan *</Label>
                      <select
                        id="quantityUnit"
                        name="quantityUnit"
                        value={formData.quantityUnit}
                        onChange={handleInputChange}
                        disabled={isLoading}
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground"
                      >
                        {units.map((unit) => (
                          <option key={unit} value={unit}>
                            {unit.charAt(0).toUpperCase() + unit.slice(1)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="expiryDate">Tanggal Kedaluwarsa *</Label>
                      <Input
                        id="expiryDate"
                        name="expiryDate"
                        type="date"
                        value={formData.expiryDate}
                        onChange={handleInputChange}
                        disabled={isLoading}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="expiryTime">Waktu Kedaluwarsa</Label>
                    <Input
                      id="expiryTime"
                      name="expiryTime"
                      type="time"
                      value={formData.expiryTime}
                      onChange={handleInputChange}
                      disabled={isLoading}
                    />
                  </div>
                </div>

                {/* Photo Section */}
                <div className="space-y-4 border-t pt-6">
                  <h3 className="font-semibold text-lg">Foto Makanan</h3>

                  {preview ? (
                    <div className="relative">
                      <img
                        src={preview || "/placeholder.svg"}
                        alt="Preview"
                        className="w-full h-64 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={handleRemoveFile}
                        className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <p className="text-xs text-muted-foreground mt-2">{fileName}</p>
                    </div>
                  ) : (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:bg-secondary transition"
                    >
                      <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                      <p className="font-medium text-foreground mb-1">Klik atau drag file di sini</p>
                      <p className="text-xs text-muted-foreground">PNG, JPG, GIF maksimal 5MB</p>
                    </div>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>

                {/* Location Section */}
                <div className="space-y-4 border-t pt-6">
                  <h3 className="font-semibold text-lg">Lokasi Pickup</h3>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="city">Kota/Kabupaten *</Label>
                      <Input
                        id="city"
                        name="city"
                        placeholder="cth: Jakarta, Bandung"
                        value={formData.city}
                        onChange={handleInputChange}
                        disabled={isLoading}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="location">Alamat Lengkap *</Label>
                      <Input
                        id="location"
                        name="location"
                        placeholder="cth: Jl. Merdeka No. 123"
                        value={formData.location}
                        onChange={handleInputChange}
                        disabled={isLoading}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes">Catatan Tambahan</Label>
                    <Textarea
                      id="notes"
                      name="notes"
                      placeholder="Informasi penting lainnya untuk penerima atau driver..."
                      value={formData.notes}
                      onChange={handleInputChange}
                      disabled={isLoading}
                      rows={2}
                    />
                  </div>
                </div>

                {/* Contact Section */}
                <div className="space-y-4 border-t pt-6">
                  <h3 className="font-semibold text-lg">Informasi Kontak</h3>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="contactPerson">Nama Kontak *</Label>
                      <Input
                        id="contactPerson"
                        name="contactPerson"
                        placeholder="Nama yang bisa dihubungi"
                        value={formData.contactPerson}
                        onChange={handleInputChange}
                        disabled={isLoading}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Nomor Telepon *</Label>
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        placeholder="+62 812-3456-7890"
                        value={formData.phone}
                        onChange={handleInputChange}
                        disabled={isLoading}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Alert Box */}
                <Alert className="bg-primary/10 border-primary">
                  <AlertCircle className="h-4 w-4 text-primary" />
                  <AlertDescription className="text-primary">
                    Donasi Anda akan diverifikasi oleh admin sebelum ditampilkan kepada penerima.
                  </AlertDescription>
                </Alert>

                {/* Buttons */}
                <div className="flex gap-3 pt-6 border-t">
                  <Button type="submit" className="flex-1" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Sedang Mengirim...
                      </>
                    ) : (
                      "Ajukan Donasi"
                    )}
                  </Button>

                  <Link href="/donor/dashboard" className="flex-1">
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
