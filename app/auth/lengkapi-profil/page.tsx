"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { AlertCircle, Loader2 } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { authApi } from "@/lib/api/auth"
import {
  USERNAME_REGEX,
  getStoredProfile,
  redirectPathForRole,
  saveSession,
  getStoredToken,
  isGoogleCreatedAccount,
  takePreferredOAuthRole,
} from "@/lib/auth/session"

type PublicRole = "donor" | "recipient"

/** Dibuka sekali setelah login Google pertama: pilih peran, username, dan kontak */
export default function CompleteProfilePage() {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [role, setRole] = useState<PublicRole>("donor")
  const [formData, setFormData] = useState({ fullName: "", username: "", phone: "", address: "" })

  useEffect(() => {
    const profile = getStoredProfile()
    if (!profile || !getStoredToken()) {
      router.replace("/login")
      return
    }
    ;(async () => {
      // Hanya akun baru dari Google yang perlu halaman ini
      if (profile.username || !(await isGoogleCreatedAccount())) {
        router.replace(redirectPathForRole(profile.role))
        return
      }
      const preferred = takePreferredOAuthRole()
      if (preferred) setRole(preferred)
      else if (profile.role === "recipient") setRole("recipient")
      setFormData((prev) => ({
        ...prev,
        fullName: profile.full_name || "",
        phone: profile.phone || "",
        address: profile.address || "",
      }))
      setReady(true)
    })()
  }, [router])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name } = e.target
    const value = name === "username" ? e.target.value.toLowerCase().replace(/\s/g, "") : e.target.value
    setFormData((prev) => ({ ...prev, [name]: value }))
    setError("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.fullName.trim() || !formData.username || !formData.phone.trim() || !formData.address.trim()) {
      setError("Semua field harus diisi")
      return
    }
    if (!USERNAME_REGEX.test(formData.username)) {
      setError("Username harus 3–30 karakter: huruf kecil, angka, titik, atau garis bawah")
      return
    }

    setIsLoading(true)
    try {
      const res = await authApi.completeProfile({ role, ...formData })
      const profile = res.data.data
      const token = getStoredToken()
      if (token) saveSession(token, profile)
      router.replace(redirectPathForRole(profile.role))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan profil. Silakan coba lagi.")
      setIsLoading(false)
    }
  }

  if (!ready) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary px-4 py-12">
      <div className="w-full max-w-md">
        <Card className="rounded-2xl shadow-[0_24px_60px_-34px_rgba(23,54,42,0.4)]">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl">Satu langkah lagi</CardTitle>
            <CardDescription>
              Akun Google Anda sudah terhubung. Lengkapi data berikut agar donasi bisa diatur dan diantar dengan
              benar.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-3">
                <Label className="text-base font-semibold">Saya ingin bergabung sebagai:</Label>
                <RadioGroup value={role} onValueChange={(value) => setRole(value as PublicRole)}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="donor" id="donor" />
                    <Label htmlFor="donor" className="cursor-pointer font-normal">
                      Donatur (pemberi makanan)
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="recipient" id="recipient" />
                    <Label htmlFor="recipient" className="cursor-pointer font-normal">
                      Penerima (pencari makanan)
                    </Label>
                  </div>
                </RadioGroup>
                <p className="text-xs text-muted-foreground">Peran tidak bisa diubah setelah disimpan.</p>
              </div>

              <div className="space-y-4 border-t pt-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Nama Lengkap</Label>
                  <Input
                    id="fullName"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    disabled={isLoading}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    name="username"
                    autoCapitalize="none"
                    placeholder="contoh: budi_santoso"
                    value={formData.username}
                    onChange={handleChange}
                    disabled={isLoading}
                    maxLength={30}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    3–30 karakter: huruf kecil, angka, titik, atau garis bawah.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Nomor Telepon</Label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="+62 812-3456-7890"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={isLoading}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Alamat</Label>
                  <Input
                    id="address"
                    name="address"
                    placeholder="Jalan, Kota, Provinsi"
                    value={formData.address}
                    onChange={handleChange}
                    disabled={isLoading}
                    required
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  "Simpan dan lanjutkan"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
