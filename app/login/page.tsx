"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { BrandLogo } from "@/components/brand-logo"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertCircle, Loader2 } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { signInWithEmail, signOut, redirectPathForRole } from "@/lib/auth/session"
import { isSupabaseConfigured } from "@/lib/supabase/client"
import { AuthDivider, GoogleButton } from "@/components/google-button"

export default function LoginPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [formData, setFormData] = useState({
    identifier: "",
    password: "",
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setError("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (!formData.identifier || !formData.password) {
        setError("Email/username dan password harus diisi")
        return
      }

      const { profile } = await signInWithEmail(formData.identifier, formData.password)
      if (profile.role === "admin") {
        // Admin wajib masuk lewat portal admin (dengan verifikasi 2 langkah)
        await signOut()
        setError("Akun admin harus masuk melalui portal admin.")
        return
      }
      router.refresh()
      router.push(redirectPathForRole(profile.role))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login gagal. Silakan cek email dan password Anda.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-secondary flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Link href="/" aria-label="BagiRasa, beranda" className="mx-auto mb-6 block w-fit rounded-md">
          <BrandLogo width={150} />
        </Link>
        <Card className="rounded-2xl shadow-[0_24px_60px_-34px_rgba(23,54,42,0.4)]">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl">Selamat Datang Kembali</CardTitle>
            <CardDescription>Masuk ke akun BagiRasa Anda untuk melanjutkan</CardDescription>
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
                  <GoogleButton onError={setError} disabled={isLoading} />
                  <AuthDivider text="atau masuk dengan email/username" />
                </>
              )}

              <div className="space-y-2">
                <Label htmlFor="identifier">Email atau Username</Label>
                <Input
                  id="identifier"
                  name="identifier"
                  type="text"
                  autoComplete="username"
                  autoCapitalize="none"
                  placeholder="nama@contoh.com atau username"
                  value={formData.identifier}
                  onChange={handleChange}
                  disabled={isLoading}
                  required
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link href="/forgot-password" className="text-sm text-primary hover:underline">
                    Lupa password?
                  </Link>
                </div>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  disabled={isLoading}
                  required
                />
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Sedang Masuk...
                  </>
                ) : (
                  "Masuk"
                )}
              </Button>

              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-card text-muted-foreground">Belum punya akun?</span>
                </div>
              </div>

              <Link href="/register">
                <Button type="button" variant="outline" className="w-full bg-transparent" disabled={isLoading}>
                  Daftar Sekarang
                </Button>
              </Link>

              {/* Demo Info */}
              <div className="mt-6 p-3 bg-secondary rounded-md text-xs text-muted-foreground space-y-1">
                <p className="font-semibold">
                  {isSupabaseConfigured ? "Login via Supabase Auth" : "Mode demo (tanpa Supabase):"}
                </p>
                {!isSupabaseConfigured && (
                  <>
                    <p>Donor: donor@demo.com</p>
                    <p>Recipient: recipient@demo.com</p>
                  </>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
