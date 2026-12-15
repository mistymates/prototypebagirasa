import Link from "next/link"
import { Button } from "@/components/ui/button"
import { BrandLogo } from "@/components/brand-logo"

/** Header & footer untuk halaman publik (beranda, tentang kami) */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" aria-label="BagiRasa, beranda" className="rounded-md">
          <BrandLogo width={128} />
        </Link>
        <nav className="hidden items-center gap-7 text-sm font-medium text-muted-foreground md:flex">
          <Link href="/#cara-kerja" className="hover:text-foreground">
            Cara kerja
          </Link>
          <Link href="/#peran" className="hover:text-foreground">
            Donatur &amp; penerima
          </Link>
          <Link href="/tentang" className="hover:text-foreground">
            Tentang kami
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link href="/login">Masuk</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/register">Daftar</Link>
          </Button>
        </div>
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <BrandLogo width={112} />
          <p className="mt-2 text-sm text-muted-foreground">Platform donasi makanan untuk mengurangi makanan terbuang.</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <Link href="/tentang" className="hover:text-foreground">
            Tentang kami
          </Link>
          <Link href="/login" className="hover:text-foreground">
            Masuk
          </Link>
          <Link href="/register" className="hover:text-foreground">
            Daftar
          </Link>
          <span>&copy; 2026 BagiRasa</span>
        </div>
      </div>
    </footer>
  )
}
