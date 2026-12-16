"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { BrandLogo } from "@/components/brand-logo"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { AlertCircle, Loader2, CheckCircle2 } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { signUpWithEmail, redirectPathForRole, USERNAME_REGEX } from "@/lib/auth/session"
import { isSupabaseConfigured } from "@/lib/supabase/client"
import { AuthDivider, GoogleButton } from "@/components/google-button"

type PublicRole = "donor" | "recipient"

export default function RegisterPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const rawRole = searchParams.get("role")
  const initialRole: PublicRole = rawRole === "recipient" ? "recipient" : "donor"

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [role, setRole] = useState<PublicRole>(initialRole)
  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    address: "",
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name } = e.target
    // Username selalu huruf kecil tanpa spasi
    const value = name === "username" ? e.target.value.toLowerCase().replace(/\s/g, "") : e.target.value
    setFormData((prev) => ({ ...prev, [name]: value }))
    setError("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    // Validation
    if (!formData.fullName || !formData.username || !formData.email || !formData.phone || !formData.password || !formData.address) {
      setError("Semua field harus diisi")
      return
    }

    if (formData.password.length < 8) {
      setError("Password minimal 8 karakter")
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Password tidak cocok")
      return
    }

    if (!USERNAME_REGEX.test(formData.username)) {
      setError("Username harus 3–30 karakter: huruf kecil, angka, titik, atau garis bawah")
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      setError("Email tidak valid")
      return
    }

    setIsLoading(true)

    try {
      if (!isSupabaseConfigured) {
        setError("Supabase belum dikonfigurasi. Tambahkan NEXT_PUBLIC_SUPABASE_URL di .env.local")
        return
      }

      const result = await signUpWithEmail({
        email: formData.email,
        username: formData.username,
        password: formData.password,
        fullName: formData.fullName,
        phone: formData.phone,
        address: formData.address,
        role,
      })

      setSuccess(true)

      if (result.session) {
        setTimeout(() => router.push(redirectPathForRole(role)), 1500)
      } else {
        setTimeout(() => router.push("/login"), 2000)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Pendaftaran gagal. Silakan coba lagi.")
    } finally {
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-secondary flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <Card>
            <CardContent className="pt-12 text-center">
              <CheckCircle2 className="w-16 h-16 text-primary mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-foreground mb-2">Selamat!</h2>
              <p className="text-muted-foreground mb-6">
                Akun Anda berhasil dibuat. Silakan tunggu, kami akan mengarahkan Anda ke halaman login...
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-secondary flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Link href="/" aria-label="BagiRasa, beranda" className="mx-auto mb-6 block w-fit rounded-md">
          <BrandLogo width={150} />
        </Link>
        <Card className="rounded-2xl shadow-[0_24px_60px_-34px_rgba(23,54,42,0.4)]">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl">Daftar di BagiRasa</CardTitle>
            <CardDescription>Buat akun baru untuk bergabung dengan ekosistem donasi makanan</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {isSupabaseConfigured && (
                <>
                  <GoogleButton
                    label="Daftar dengan Google"
                    preferredRole={role}
                    onError={setError}
                    disabled={isLoading}
                  />
                  <AuthDivider text="atau daftar dengan email" />
                </>
              )}

              {/* Role Selection */}
              <div className="space-y-3">
                <Label className="text-base font-semibold">Saya adalah:</Label>
                <RadioGroup value={role} onValueChange={(value) => setRole(value as PublicRole)}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="donor" id="donor" />
                    <Label htmlFor="donor" className="font-normal cursor-pointer">
                      Donatur (pemberi makanan)
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="recipient" id="recipient" />
                    <Label htmlFor="recipient" className="font-normal cursor-pointer">
                      Penerima (pencari makanan)
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="border-t pt-4 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Nama Lengkap</Label>
                  <Input
                    id="fullName"
                    name="fullName"
                    placeholder="Nama Anda"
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
                    autoComplete="username"
                    autoCapitalize="none"
                    placeholder="contoh: budi_santoso"
                    value={formData.username}
                    onChange={handleChange}
                    disabled={isLoading}
                    maxLength={30}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    3–30 karakter: huruf kecil, angka, titik, atau garis bawah. Bisa dipakai untuk login.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="nama@contoh.com"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={isLoading}
                    required
                  />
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

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="Minimal 8 karakter"
                    value={formData.password}
                    onChange={handleChange}
                    disabled={isLoading}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Konfirmasi Password</Label>
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    placeholder="Ulangi password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    disabled={isLoading}
                    required
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Sedang Mendaftar...
                  </>
                ) : (
                  "Daftar"
                )}
              </Button>

              <div className="text-center text-sm text-muted-foreground">
                Sudah punya akun?{" "}
                <Link href="/login" className="text-primary hover:underline">
                  Masuk di sini
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
