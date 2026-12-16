"use client"

import { useEffect, useState } from "react"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"
import {
  Heart,
  MapPin,
  Package,
  PackageCheck,
  Clock,
  ClipboardList,
  Search,
  ArrowRight,
  Loader2,
  AlertCircle,
} from "lucide-react"
import { DashboardHero, EmptyState, StatCard } from "@/components/app-ui"
import { recipientApi, type DonationRequest } from "@/lib/api/recipient"
import { useAuth } from "@/lib/hooks/use-auth"
import { portionLabel, type Donation } from "@/lib/donations/types"

export default function RecipientDashboard() {
  const { userRole, userName } = useAuth()
  const [availableDonations, setAvailableDonations] = useState<Donation[]>([])
  const [requests, setRequests] = useState<DonationRequest[]>([])
  const [loadingDonations, setLoadingDonations] = useState(true)
  const [loadingRequests, setLoadingRequests] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    recipientApi
      .listDonations()
      .then((res) => setAvailableDonations(res.data.data ?? []))
      .catch((err) => setError(err.message))
      .finally(() => setLoadingDonations(false))

    recipientApi
      .listRequests()
      .then((res) => setRequests(res.data.data ?? []))
      .catch(() => {})
      .finally(() => setLoadingRequests(false))
  }, [])

  const receivedCount = requests.filter((r) => r.status === "diterima").length
  const activeCount = requests.filter((r) => ["pending", "approved"].includes(r.status)).length

  const loadingValue = (v: number) => (loadingRequests ? "…" : v)

  return (
    <>
      <Navbar userRole={userRole} userName={userName} />
      <div className="min-h-screen app-canvas">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <DashboardHero
            role="Penerima"
            name={userName}
            description="Temukan donasi makanan di sekitar Anda dan pantau permohonan yang sudah diajukan."
            actions={
              <>
                <Button asChild className="bg-kuning text-daun hover:bg-kuning/90">
                  <Link href="/recipient/donasi-tersedia">
                    <Search className="w-4 h-4" />
                    Cari donasi
                  </Link>
                </Button>
                <Button asChild variant="outline" className="border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white">
                  <Link href="/recipient/permohonan">Permohonan saya</Link>
                </Button>
              </>
            }
          />

          <div className="grid sm:grid-cols-3 gap-4 mb-8">
            <StatCard label="Donasi diterima" value={loadingValue(receivedCount)} icon={PackageCheck} tone="green" />
            <StatCard label="Permohonan aktif" value={loadingValue(activeCount)} icon={Clock} tone="amber" />
            <StatCard label="Total permohonan" value={loadingValue(requests.length)} icon={ClipboardList} tone="blue" />
          </div>

          <Tabs defaultValue="available" className="w-full gap-4">
            <TabsList className="grid w-full grid-cols-2 sm:w-[420px]">
              <TabsTrigger value="available">Donasi tersedia</TabsTrigger>
              <TabsTrigger value="history">Riwayat permohonan</TabsTrigger>
            </TabsList>

            <TabsContent value="available">
              {error && (
                <Alert variant="destructive" className="mb-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {loadingDonations ? (
                <div className="flex items-center justify-center py-16">
                  <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                </div>
              ) : availableDonations.length === 0 ? (
                <Card>
                  <EmptyState
                    icon={Heart}
                    title="Belum ada donasi tersedia"
                    description="Donasi baru muncul di sini setelah diverifikasi admin. Coba cek lagi nanti."
                  />
                </Card>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {availableDonations.map((donation) => (
                    <Link
                      key={donation.id}
                      href={`/recipient/donasi/${donation.id}`}
                      className="group flex gap-4 rounded-2xl border border-border/80 bg-card p-4 shadow-[0_1px_2px_rgba(23,54,42,0.04),0_10px_28px_-18px_rgba(23,54,42,0.22)] transition hover:border-sage focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hijau"
                    >
                      <div className="size-28 shrink-0 overflow-hidden rounded-xl bg-muted">
                        <img
                          src={donation.image || "/placeholder.svg"}
                          alt={donation.foodName}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h4 className="truncate text-lg font-bold text-daun">{donation.foodName}</h4>
                            <p className="truncate text-sm text-muted-foreground">{donation.donor}</p>
                          </div>
                          <span className="shrink-0 rounded-full bg-sage-soft px-2.5 py-1 text-xs font-medium text-hijau">
                            s.d. {donation.expiryDate}
                          </span>
                        </div>
                        <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                          <p className="flex items-center gap-1.5">
                            <Package className="size-4 shrink-0" />
                            {portionLabel(donation)}
                            {donation.distance && <span>· {donation.distance}</span>}
                          </p>
                          <p className="flex items-start gap-1.5">
                            <MapPin className="mt-0.5 size-4 shrink-0" />
                            <span className="line-clamp-2">{donation.location}</span>
                          </p>
                        </div>
                        <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-semibold text-hijau">
                          Ajukan permohonan
                          <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="history">
              {loadingRequests ? (
                <div className="flex items-center justify-center py-16">
                  <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                </div>
              ) : requests.length === 0 ? (
                <Card>
                  <EmptyState
                    icon={ClipboardList}
                    title="Belum ada permohonan"
                    description="Ajukan permohonan dari daftar donasi tersedia."
                  />
                </Card>
              ) : (
                <Card className="gap-0 py-2">
                  <ul className="divide-y divide-border/80">
                    {requests.map((req) => (
                      <li key={req.id} className="flex items-center gap-4 px-5 py-4">
                        <div className="size-14 shrink-0 overflow-hidden rounded-xl bg-muted">
                          <img
                            src={req.image || "/placeholder.svg"}
                            alt={req.foodName}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="truncate font-semibold text-daun">{req.foodName}</h4>
                          <p className="truncate text-sm text-muted-foreground">
                            {req.donor} · {req.requestDate}
                          </p>
                        </div>
                        <StatusBadge status={req.status} />
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  )
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; className: string }> = {
    pending: { label: "Menunggu", className: "bg-yellow-100 text-yellow-700" },
    approved: { label: "Disetujui", className: "bg-blue-100 text-blue-700" },
    diterima: { label: "Diterima", className: "bg-green-100 text-green-700" },
    rejected: { label: "Ditolak", className: "bg-red-100 text-red-700" },
    dikirim: { label: "Dikirim", className: "bg-purple-100 text-purple-700" },
  }
  const s = map[status] ?? { label: status, className: "bg-muted text-muted-foreground" }
  return (
    <span className={`shrink-0 text-xs px-2.5 py-1 rounded-full font-semibold ${s.className}`}>
      {s.label}
    </span>
  )
}
