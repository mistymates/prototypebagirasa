"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { LogOut, Menu, X } from "lucide-react"
import { useState } from "react"
import { NotificationCenter } from "./notification-center"
import { useAuth } from "@/lib/hooks/use-auth"

interface NavbarProps {
  userRole?: "donor" | "recipient" | "admin"
  userName?: string
}

export function Navbar({ userRole: roleProp, userName: nameProp }: NavbarProps) {
  const { profile, userRole: authRole, userName: authName } = useAuth()
  const userRole = (profile?.role ?? roleProp ?? authRole) as "donor" | "recipient" | "admin"
  const userName = profile?.full_name?.trim() || nameProp || authName

  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()

  const getNavLinks = () => {
    if (!userRole) return []

    const baseLinks = [{ href: `/${userRole}/dashboard`, label: "Dashboard" }]

    if (userRole === "donor") {
      return [
        ...baseLinks,
        { href: "/donor/donasi-baru", label: "Donasi Baru" },
        { href: "/donor/permintaan", label: "Permintaan Masuk" },
        { href: "/donor/riwayat", label: "Riwayat" },
        { href: "/donor/lacakan", label: "Lacakan" },
      ]
    }

    if (userRole === "recipient") {
      return [
        ...baseLinks,
        { href: "/recipient/donasi-tersedia", label: "Donasi Tersedia" },
        { href: "/recipient/permohonan", label: "Permohonan" },
        { href: "/recipient/riwayat", label: "Riwayat" },
      ]
    }

    if (userRole === "admin") {
      return [
        ...baseLinks,
        { href: "/admin/verifikasi", label: "Verifikasi" },
        { href: "/admin/permohonan", label: "Permohonan" },
        { href: "/admin/pengguna", label: "Pengguna" },
        { href: "/admin/distribusi", label: "Distribusi" },
        { href: "/admin/laporan", label: "Laporan" },
      ]
    }

    return baseLinks
  }

  const navLinks = getNavLinks()

  return (
    <nav className="border-b bg-card sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <img src="/BagiRasa_logo.png" alt="BagiRasa" className="h-24 w-auto" />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm transition ${
                  pathname === link.href ? "text-primary font-semibold" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right section */}
          <div className="flex items-center gap-4">
            {userRole && (
              <>
                <NotificationCenter />
                <Link href="/profile">
                  <Button variant="ghost" size="sm">
                    {userName || "Profil"}
                  </Button>
                </Link>
                <Link href="/logout">
                  <Button variant="ghost" size="sm">
                    <LogOut className="w-4 h-4" />
                  </Button>
                </Link>
              </>
            )}

            {/* Mobile menu button */}
            <button onClick={() => setIsOpen(!isOpen)} className="md:hidden p-2">
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden pt-4 pb-3 space-y-2 border-t mt-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`block px-3 py-2 rounded-md text-sm transition ${
                  pathname === link.href
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-muted-foreground hover:bg-secondary"
                }`}
                onClick={() => setIsOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  )
}
