"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertCircle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { finishOAuthSignIn, redirectPathForRole, signOut } from "@/lib/auth/session"

/** Halaman tujuan setelah pengguna memilih akun di Google */
export default function AuthCallbackPage() {
  const router = useRouter()
  const [error, setError] = useState("")
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true

    // Google/Supabase mengirim error lewat query (?error=...) atau hash (#error=...)
    const query = new URLSearchParams(window.location.search)
    const hash = new URLSearchParams(window.location.hash.slice(1))
    const oauthError = query.get("error") || hash.get("error")
    if (oauthError) {
      setError(
        oauthError === "access_denied"
          ? "Login Google dibatalkan."
          : "Login Google gagal. Silakan coba lagi.",
      )
      return
    }

    ;(async () => {
      try {
        const { profile, needsProfile } = await finishOAuthSignIn()
        if (profile.role === "admin") {
          await signOut()
          setError("Akun admin harus masuk melalui portal admin.")
          return
        }
        if (profile.status === "suspended") {
          await signOut()
          setError("Akun Anda sedang dinonaktifkan. Hubungi admin BagiRasa.")
          return
        }
        router.replace(needsProfile ? "/auth/lengkapi-profil" : redirectPathForRole(profile.role))
      } catch (err) {
        setError(err instanceof Error ? err.message : "Login Google gagal. Silakan coba lagi.")
      }
    })()
  }, [router])

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      {error ? (
        <div className="w-full max-w-sm text-center">
          <AlertCircle className="mx-auto mb-3 size-10 text-destructive" />
          <p className="mb-6 font-medium text-foreground">{error}</p>
          <Button asChild className="w-full">
            <Link href="/login">Kembali ke halaman masuk</Link>
          </Button>
        </div>
      ) : (
        <div className="flex items-center gap-3 text-muted-foreground" role="status">
          <Loader2 className="size-5 animate-spin" />
          Menyelesaikan login Google...
        </div>
      )}
    </div>
  )
}
