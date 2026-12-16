"use client"

import { useCallback, useEffect, useState } from "react"
import { Navbar } from "@/components/navbar"
import { useDonations } from "@/lib/hooks/use-donations"
import { useAuth } from "@/lib/hooks/use-auth"
import { adminApi } from "@/lib/api/admin"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import {
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  Loader2,
  ShieldCheck,
  ClipboardCheck,
  Truck,
  BarChart3,
  ArrowRight,
} from "lucide-react"
import { DashboardHero, EmptyState, StatCard } from "@/components/app-ui"

const SHORTCUTS = [
  { href: "/admin/permohonan", label: "Permohonan", description: "Setujui permohonan penerima", icon: ClipboardCheck },
  { href: "/admin/distribusi", label: "Distribusi", description: "Pantau pengambilan & pengiriman", icon: Truck },
  { href: "/admin/pengguna", label: "Pengguna", description: "Kelola akun donatur & penerima", icon: Users },
  { href: "/admin/laporan", label: "Laporan", description: "Statistik platform", icon: BarChart3 },
]
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts"

export default function AdminDashboard() {
  const { userName } = useAuth()
  const { pending, verified, rejected, ready, error, donations } = useDonations("admin")
  const [summary, setSummary] = useState({
    totalUsers: 0,
    totalDonations: 0,
    donationsPending: 0,
    donationsVerified: 0,
    donationsRejected: 0,
  })
  const [chartData, setChartData] = useState<{ name: string; donations: number; verified?: number }[]>([])
  const [geocoding, setGeocoding] = useState(false)
  const [geocodeResult, setGeocodeResult] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const fetchSummary = useCallback(() => {
    adminApi
      .getDashboard()
      .then((res) => {
        setSummary(res.data.data.summary as typeof summary)
        const charts = res.data.data.chartData as { name: string; donations: number; verified?: number }[]
        if (charts?.length) setChartData(charts)
        setLastUpdated(new Date())
      })
      .catch(() => {
        /* tetap pakai data donasi dari hook */
      })
  }, [])

  // Re-fetch summary setiap kali daftar donasi berubah (dipicu Supabase Realtime atau polling)
  useEffect(() => {
    fetchSummary()
  }, [fetchSummary, donations.length])

  const pendingVerifications = pending.map((d) => ({
    id: d.id,
    donor: d.donor,
    food: d.foodName,
    qty: d.quantity,
    time: d.submittedDate,
  }))

  const userChartData = chartData.map((c) => ({
    name: c.name,
    users: c.verified ?? 0,
    donations: c.donations,
  }))

  const v = (n: number) => (!ready ? "…" : n)

  return (
    <>
      <Navbar userRole="admin" />
      <div className="min-h-screen app-canvas">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <DashboardHero
            role="Admin BagiRasa"
            name={userName}
            description="Verifikasi donasi, setujui permohonan, dan pantau distribusi di seluruh platform."
            actions={
              <>
                <Button asChild className="bg-kuning text-daun hover:bg-kuning/90">
                  <Link href="/admin/verifikasi">
                    <ShieldCheck className="w-4 h-4" />
                    Verifikasi donasi
                  </Link>
                </Button>
              </>
            }
          >
            {(lastUpdated || error) && (
              <div className="mt-4 space-y-1 text-sm">
                {lastUpdated && (
                  <p className="text-white/60">Diperbarui {lastUpdated.toLocaleTimeString("id-ID")}</p>
                )}
                {error && <p className="text-kuning">{error}</p>}
              </div>
            )}
          </DashboardHero>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard label="Total pengguna" value={summary.totalUsers} icon={Users} tone="blue" />
            <StatCard label="Menunggu verifikasi" value={v(pending.length)} icon={Clock} tone="amber" />
            <StatCard label="Terverifikasi" value={v(verified.length)} icon={CheckCircle2} tone="green" />
            <StatCard label="Ditolak" value={v(rejected.length)} icon={XCircle} tone="red" />
          </div>

          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CardTitle>Donasi per bulan</CardTitle>
                <CardDescription>Jumlah donasi masuk tiap bulan</CardDescription>
              </CardHeader>
              <CardContent>
                {chartData.length === 0 ? (
                  <p className="text-center py-16 text-muted-foreground text-sm">Belum ada data donasi</p>
                ) : (
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#dde7df" vertical={false} />
                      <XAxis dataKey="name" tick={{ fill: "#5a6b62", fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis allowDecimals={false} tick={{ fill: "#5a6b62", fontSize: 12 }} axisLine={false} tickLine={false} width={32} />
                      <Tooltip />
                      <Line type="monotone" dataKey="donations" stroke="#2f7a57" strokeWidth={2.5} dot={{ r: 3, fill: "#2f7a57" }} name="Total" />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Donasi terverifikasi</CardTitle>
                <CardDescription>Donasi yang lolos verifikasi tiap bulan</CardDescription>
              </CardHeader>
              <CardContent>
                {userChartData.length === 0 ? (
                  <p className="text-center py-16 text-muted-foreground text-sm">Belum ada data</p>
                ) : (
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={userChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#dde7df" vertical={false} />
                      <XAxis dataKey="name" tick={{ fill: "#5a6b62", fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis allowDecimals={false} tick={{ fill: "#5a6b62", fontSize: 12 }} axisLine={false} tickLine={false} width={32} />
                      <Tooltip />
                      <Bar dataKey="donations" fill="#8cc3a5" radius={[6, 6, 0, 0]} name="Donasi" />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Donasi menunggu verifikasi</CardTitle>
                <CardDescription>{pendingVerifications.length} donasi perlu diperiksa</CardDescription>
              </CardHeader>
              <CardContent>
                {!ready ? (
                  <p className="text-muted-foreground text-sm">Memuat...</p>
                ) : pendingVerifications.length === 0 ? (
                  <EmptyState
                    icon={CheckCircle2}
                    title="Semua donasi sudah diperiksa"
                    description="Donasi baru dari donatur akan muncul di sini."
                  />
                ) : (
                  <div className="divide-y divide-border/80">
                    {pendingVerifications.slice(0, 6).map((item) => (
                      <div key={item.id} className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                        <div className="min-w-0 flex-1">
                          <h4 className="truncate font-semibold text-daun">{item.food}</h4>
                          <p className="truncate text-sm text-muted-foreground">
                            {item.donor} · {item.qty} · {item.time}
                          </p>
                        </div>
                        <Button asChild size="sm" className="shrink-0">
                          <Link href="/admin/verifikasi">Periksa</Link>
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Kelola platform</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {SHORTCUTS.map(({ href, label, description, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className="group flex items-center gap-3 rounded-xl border border-border/80 p-3 transition hover:border-sage hover:bg-sage-soft/50"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sage-soft text-hijau">
                      <Icon className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-daun">{label}</span>
                      <span className="block truncate text-xs text-muted-foreground">{description}</span>
                    </span>
                    <ArrowRight className="size-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-hijau" />
                  </Link>
                ))}

                <div className="mt-4 border-t border-border/80 pt-4">
                  <p className="text-xs text-muted-foreground">
                    Koordinat donasi baru terisi otomatis. Gunakan ini hanya jika ada donasi yang tidak muncul di peta.
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-2 -ml-2 text-hijau"
                    disabled={geocoding}
                    onClick={async () => {
                      setGeocoding(true)
                      setGeocodeResult(null)
                      try {
                        const res = await adminApi.geocodeDonations()
                        const { geocoded, total } = res.data.data
                        setGeocodeResult(
                          total === 0
                            ? "Semua donasi sudah punya koordinat."
                            : `${geocoded} dari ${total} donasi berhasil diberi koordinat.`,
                        )
                      } catch {
                        setGeocodeResult("Gagal mencari koordinat. Coba lagi nanti.")
                      } finally {
                        setGeocoding(false)
                      }
                    }}
                  >
                    {geocoding ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
                    {geocoding ? "Mencari koordinat..." : "Lengkapi koordinat peta"}
                  </Button>
                  {geocodeResult && <p className="mt-1 text-xs text-muted-foreground">{geocodeResult}</p>}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  )
}
