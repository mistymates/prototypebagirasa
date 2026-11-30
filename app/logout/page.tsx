"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { getStoredProfile, signOut } from "@/lib/auth/session"

export default function LogoutPage() {
  const router = useRouter()

  useEffect(() => {
    const wasAdmin = getStoredProfile()?.role === "admin"
    signOut().finally(() => {
      router.push(wasAdmin ? "/admin/login" : "/")
    })
  }, [router])

  return (
    <div className="min-h-screen bg-secondary flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-foreground mb-2">Logout Sedang Diproses</h1>
        <p className="text-muted-foreground">Terima kasih telah menggunakan BagiRasa</p>
      </div>
    </div>
  )
}
