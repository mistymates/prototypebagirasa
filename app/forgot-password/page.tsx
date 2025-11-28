"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertCircle, Loader2, CheckCircle2, ArrowLeft } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<"email" | "code" | "password" | "success">("email")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [email, setEmail] = useState("")
  const [code, setCode] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!email) {
      setError("Email harus diisi")
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      setError("Email tidak valid")
      return
    }

    setIsLoading(true)
    try {
      // TODO: Implement actual email verification
      await new Promise((resolve) => setTimeout(resolve, 1000))
      setStep("code")
    } catch (err) {
      setError("Gagal mengirim kode. Silakan coba lagi.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!code || code.length !== 6) {
      setError("Kode harus 6 digit")
      return
    }

    setIsLoading(true)
    try {
      // TODO: Implement actual code verification
      await new Promise((resolve) => setTimeout(resolve, 1000))
      setStep("password")
    } catch (err) {
      setError("Kode tidak valid. Silakan coba lagi.")
    } finally {
      setIsLoading(false)
    }
  }

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!newPassword || !confirmPassword) {
      setError("Password harus diisi")
      return
    }

    if (newPassword.length < 8) {
      setError("Password minimal 8 karakter")
      return
    }

    if (newPassword !== confirmPassword) {
      setError("Password tidak cocok")
      return
    }

    setIsLoading(true)
    try {
      // TODO: Implement actual password reset
      await new Promise((resolve) => setTimeout(resolve, 1000))
      setStep("success")
    } catch (err) {
      setError("Gagal mengubah password. Silakan coba lagi.")
    } finally {
      setIsLoading(false)
    }
  }

  if (step === "success") {
    return (
      <div className="min-h-screen bg-secondary flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <Card>
            <CardContent className="pt-12 text-center">
              <CheckCircle2 className="w-16 h-16 text-primary mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-foreground mb-2">Berhasil!</h2>
              <p className="text-muted-foreground mb-6">
                Password Anda berhasil diubah. Silakan login dengan password baru Anda.
              </p>
              <Link href="/login">
                <Button className="w-full">Kembali ke Login</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-secondary flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Card>
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl">Atur Ulang Password</CardTitle>
            <CardDescription>
              {step === "email" && "Masukkan email Anda untuk menerima kode verifikasi"}
              {step === "code" && "Masukkan kode 6 digit yang telah dikirim ke email Anda"}
              {step === "password" && "Buat password baru yang kuat"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={
                step === "email" ? handleEmailSubmit : step === "code" ? handleCodeSubmit : handlePasswordSubmit
              }
              className="space-y-4"
            >
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {step === "email" && (
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="nama@contoh.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isLoading}
                    required
                  />
                </div>
              )}

              {step === "code" && (
                <div className="space-y-2">
                  <Label htmlFor="code">Kode Verifikasi</Label>
                  <Input
                    id="code"
                    placeholder="000000"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    disabled={isLoading}
                    maxLength={6}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Belum terima kode?{" "}
                    <button
                      type="button"
                      className="text-primary hover:underline disabled:opacity-50"
                      disabled={isLoading}
                    >
                      Kirim ulang
                    </button>
                  </p>
                </div>
              )}

              {step === "password" && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="newPassword">Password Baru</Label>
                    <Input
                      id="newPassword"
                      type="password"
                      placeholder="Minimal 8 karakter"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      disabled={isLoading}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Konfirmasi Password</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder="Ulangi password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      disabled={isLoading}
                      required
                    />
                  </div>
                </>
              )}

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Sedang Memproses...
                  </>
                ) : step === "email" ? (
                  "Kirim Kode"
                ) : step === "code" ? (
                  "Verifikasi"
                ) : (
                  "Ubah Password"
                )}
              </Button>

              <Link href="/login" className="block">
                <Button type="button" variant="outline" className="w-full bg-transparent" disabled={isLoading}>
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Kembali ke Login
                </Button>
              </Link>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
