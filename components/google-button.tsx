"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { signInWithGoogle } from "@/lib/auth/session"
import type { UserRole } from "@/lib/supabase/client"

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.63h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.8Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.94-2.9l-3.88-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.72-4.95H1.27v3.11A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.38-2.29V6.6H1.27a12 12 0 0 0 0 10.8l4.01-3.11Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44A11.5 11.5 0 0 0 12 0 12 12 0 0 0 1.27 6.6l4.01 3.11C6.22 6.88 8.87 4.77 12 4.77Z"
      />
    </svg>
  )
}

export function GoogleButton({
  label = "Masuk dengan Google",
  preferredRole,
  disabled,
  onError,
}: {
  label?: string
  preferredRole?: UserRole
  disabled?: boolean
  onError: (message: string) => void
}) {
  const [isRedirecting, setIsRedirecting] = useState(false)

  const handleClick = async () => {
    setIsRedirecting(true)
    try {
      await signInWithGoogle(preferredRole)
      // Halaman akan berpindah ke Google; biarkan tombol tetap dalam status memuat
    } catch (err) {
      onError(err instanceof Error ? err.message : "Login Google gagal. Silakan coba lagi.")
      setIsRedirecting(false)
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="h-11 w-full gap-3 bg-card font-medium"
      onClick={handleClick}
      disabled={disabled || isRedirecting}
    >
      {isRedirecting ? <Loader2 className="size-4 animate-spin" /> : <GoogleIcon />}
      {isRedirecting ? "Mengarahkan ke Google..." : label}
    </Button>
  )
}

export function AuthDivider({ text = "atau" }: { text?: string }) {
  return (
    <div className="relative my-1">
      <div className="absolute inset-0 flex items-center" aria-hidden="true">
        <div className="w-full border-t" />
      </div>
      <div className="relative flex justify-center text-sm">
        <span className="bg-card px-2 text-muted-foreground">{text}</span>
      </div>
    </div>
  )
}
