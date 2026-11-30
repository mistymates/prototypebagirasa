"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, ArrowLeft, KeyRound, Loader2, ShieldCheck, Smartphone } from "lucide-react"
import { adminCancelLogin, adminSignIn, adminVerifyCode, type AdminLoginStep } from "@/lib/auth/admin"

type Stage = { step: "credentials" } | Exclude<AdminLoginStep, { step: "done" }>

export default function AdminLoginPage() {
  const router = useRouter()
  const [stage, setStage] = useState<Stage>({ step: "credentials" })
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [code, setCode] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const finish = () => {
    router.refresh()
    router.push("/admin/dashboard")
  }

  const handleCredentials = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)
    try {
      const next = await adminSignIn(email, password)
      setPassword("")
      if (next.step === "done") return finish()
      setStage(next)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login gagal")
    } finally {
      setIsLoading(false)
    }
  }

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    if (stage.step === "credentials") return
    setError("")
    setIsLoading(true)
    try {
      await adminVerifyCode(stage.factorId, code)
      finish()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verifikasi gagal")
      setCode("")
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = async () => {
    await adminCancelLogin()
    setStage({ step: "credentials" })
    setCode("")
    setError("")
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-primary/15 flex items-center justify-center mb-3">
            <ShieldCheck className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-white">Portal Admin BagiRasa</h1>
          <p className="text-sm text-slate-400">Akses terbatas untuk administrator</p>
        </div>

        <Card className="border-slate-800">
          {stage.step === "credentials" && (
            <>
              <CardHeader className="space-y-1">
                <CardTitle className="text-xl">Masuk sebagai Admin</CardTitle>
                <CardDescription>Langkah 1 dari 2 — email dan password</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCredentials} className="space-y-4">
                  {error && <ErrorAlert message={error} />}
                  <div className="space-y-2">
                    <Label htmlFor="email">Email atau Username Admin</Label>
                    <Input
                      id="email"
                      type="text"
                      autoCapitalize="none"
                      autoComplete="username"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={isLoading}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={isLoading}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <KeyRound className="w-4 h-4 mr-2" />}
                    Lanjutkan
                  </Button>
                </form>
              </CardContent>
            </>
          )}

          {stage.step === "enroll" && (
            <>
              <CardHeader className="space-y-1">
                <CardTitle className="text-xl">Aktifkan Verifikasi 2 Langkah</CardTitle>
                <CardDescription>
                  Langkah 2 dari 2 — wajib untuk akun admin, cukup sekali di perangkat ini
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleVerify} className="space-y-4">
                  {error && <ErrorAlert message={error} />}
                  <ol className="text-sm text-muted-foreground space-y-1 list-decimal pl-5">
                    <li>Buka Google Authenticator, Microsoft Authenticator, atau Authy di HP Anda.</li>
                    <li>Scan QR code di bawah ini.</li>
                    <li>Masukkan kode 6 digit yang muncul di aplikasi.</li>
                  </ol>
                  <div className="flex justify-center">
                    <img src={stage.qrCode} alt="QR code authenticator" className="w-44 h-44 bg-white p-2 rounded-lg border" />
                  </div>
                  <div className="text-xs text-center text-muted-foreground">
                    Tidak bisa scan? Masukkan kode ini secara manual:
                    <p className="font-mono text-foreground break-all mt-1 select-all">{stage.secret}</p>
                  </div>
                  <CodeInput code={code} setCode={setCode} disabled={isLoading} />
                  <Button type="submit" className="w-full" disabled={isLoading || code.length !== 6}>
                    {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Aktifkan & Masuk
                  </Button>
                  <Button type="button" variant="ghost" className="w-full" onClick={handleCancel} disabled={isLoading}>
                    Batal
                  </Button>
                </form>
              </CardContent>
            </>
          )}

          {stage.step === "verify" && (
            <>
              <CardHeader className="space-y-1">
                <CardTitle className="text-xl">Verifikasi 2 Langkah</CardTitle>
                <CardDescription>Langkah 2 dari 2 — kode dari aplikasi authenticator</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleVerify} className="space-y-4">
                  {error && <ErrorAlert message={error} />}
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary text-sm">
                    <Smartphone className="w-5 h-5 text-primary flex-shrink-0" />
                    <span>Buka aplikasi authenticator di HP Anda dan masukkan kode BagiRasa yang sedang tampil.</span>
                  </div>
                  <CodeInput code={code} setCode={setCode} disabled={isLoading} />
                  <Button type="submit" className="w-full" disabled={isLoading || code.length !== 6}>
                    {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Verifikasi & Masuk
                  </Button>
                  <Button type="button" variant="ghost" className="w-full" onClick={handleCancel} disabled={isLoading}>
                    Gunakan akun lain
                  </Button>
                </form>
              </CardContent>
            </>
          )}
        </Card>

        <Link href="/" className="mt-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white">
          <ArrowLeft className="w-4 h-4" />
          Kembali ke beranda
        </Link>
      </div>
    </div>
  )
}

function ErrorAlert({ message }: { message: string }) {
  return (
    <Alert variant="destructive">
      <AlertCircle className="h-4 w-4" />
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  )
}

function CodeInput({ code, setCode, disabled }: { code: string; setCode: (v: string) => void; disabled: boolean }) {
  return (
    <div className="space-y-2">
      <Label htmlFor="code">Kode Verifikasi</Label>
      <Input
        id="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        placeholder="000000"
        maxLength={6}
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
        className="text-center text-2xl tracking-[0.5em] font-mono"
        disabled={disabled}
        autoFocus
        required
      />
    </div>
  )
}
