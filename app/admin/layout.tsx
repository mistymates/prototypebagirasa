"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { hasVerifiedAdminSession } from "@/lib/auth/admin"

/**
 * Semua halaman /admin/* hanya bisa dibuka oleh admin yang sudah lolos
 * verifikasi 2 langkah. Selain itu diarahkan ke /admin/login.
 * (Backend tetap menjadi pengaman utama — endpoint /api/admin mewajibkan token aal2.)
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const isLoginPage = pathname === "/admin/login"
  const [allowed, setAllowed] = useState(false)

  useEffect(() => {
    if (isLoginPage) return
    let cancelled = false
    setAllowed(false)
    hasVerifiedAdminSession().then((ok) => {
      if (cancelled) return
      if (ok) setAllowed(true)
      else router.replace("/admin/login")
    })
    return () => {
      cancelled = true
    }
  }, [isLoginPage, pathname, router])

  if (isLoginPage) return <>{children}</>

  if (!allowed) {
    return (
      <div className="min-h-screen bg-secondary flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    )
  }

  return <>{children}</>
}
