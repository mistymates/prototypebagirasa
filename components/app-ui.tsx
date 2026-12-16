import type React from "react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * Komponen tampilan bersama untuk halaman donatur, penerima, dan admin,
 * supaya ketiga peran punya bahasa visual yang sama.
 */

/** Ilustrasi tangan + nasi kotak dari logo, dipotong bulat */
function BrandMark({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("relative block overflow-hidden rounded-full bg-card", className)}>
      <img
        src="/BagiRasa_logo.png"
        alt=""
        className="absolute max-w-none"
        style={{ width: "208%", top: "-50%", left: "2%" }}
      />
    </span>
  )
}

/** Banner pembuka di halaman dashboard tiap peran */
export function DashboardHero({
  role,
  name,
  description,
  actions,
  children,
}: {
  role: string
  name: string
  description: string
  actions?: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <section className="relative mb-8 overflow-hidden rounded-[1.75rem] bg-daun px-6 py-8 text-white sm:px-10 sm:py-10">
      {/* Lingkaran dekoratif lembut */}
      <span aria-hidden className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full bg-hijau/40" />
      <span aria-hidden className="pointer-events-none absolute -bottom-28 right-40 size-56 rounded-full bg-hijau/25" />

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-sm font-medium text-sage ring-1 ring-white/15">
            {role}
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">Halo, {name}</h1>
          <p className="mt-2 text-base text-white/75 sm:text-lg">{description}</p>
          {actions && <div className="mt-6 flex flex-wrap gap-3">{actions}</div>}
          {children}
        </div>
        <BrandMark className="hidden size-36 shrink-0 ring-8 ring-white/10 lg:block" />
      </div>
    </section>
  )
}

/** Judul halaman non-dashboard */
export function PageHeader({
  icon: Icon,
  title,
  description,
  actions,
  className,
}: {
  icon?: LucideIcon
  title: string
  description?: React.ReactNode
  actions?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between", className)}>
      <div className="flex items-start gap-4">
        {Icon && (
          <span className="mt-0.5 flex size-12 shrink-0 items-center justify-center rounded-2xl bg-daun text-sage shadow-[0_10px_24px_-12px_rgba(23,54,42,0.6)]">
            <Icon className="size-6" />
          </span>
        )}
        <div>
          <h1 className="text-2xl font-extrabold tracking-[-0.02em] text-daun sm:text-3xl">{title}</h1>
          {description && <div className="mt-1 text-muted-foreground">{description}</div>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

const TONES = {
  green: "bg-sage-soft text-hijau",
  amber: "bg-amber-50 text-amber-700",
  blue: "bg-sky-50 text-sky-700",
  red: "bg-orange-50 text-orange-700",
} as const

export type StatTone = keyof typeof TONES

/** Kartu angka ringkasan */
export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "green",
  hint,
}: {
  label: string
  value: React.ReactNode
  icon: LucideIcon
  tone?: StatTone
  hint?: string
}) {
  return (
    <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-[0_1px_2px_rgba(23,54,42,0.04),0_10px_28px_-18px_rgba(23,54,42,0.22)]">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span className={cn("flex size-10 items-center justify-center rounded-xl", TONES[tone])}>
          <Icon className="size-5" />
        </span>
      </div>
      <p className="mt-2 text-3xl font-extrabold tracking-tight text-daun tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

/** Keadaan kosong yang mengarahkan ke langkah berikutnya */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon
  title: string
  description?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-sage-soft text-hijau">
        <Icon className="size-7" />
      </span>
      <p className="font-semibold text-daun">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
