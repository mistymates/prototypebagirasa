"use client"

import { useCallback, useEffect, useState } from "react"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Truck, MapPin, Clock, CheckCircle2, Search, Radio, RefreshCw, Loader2 } from "lucide-react"
import { adminApi } from "@/lib/api/admin"
import { useDonations } from "@/lib/hooks/use-donations"
import { getSupabaseClient } from "@/lib/supabase/client"
import { DeliveryMethodBadge, DeliveryStatusBadge } from "@/components/delivery-badges"

interface DistributionItem {
  id: string
  donor: string
  recipient: string
  foodName: string
  quantity: string
  driver: string
  driverPhone: string
  status: string
  pickupTime: string
  deliveryTime: string
  distance: string
  donationId?: string
  requestId?: string
  deliveryMethod?: string
  deliveryStatus?: string
  deliveryAddress?: string
  donorAddress?: string
  recipientPhone?: string
}

const STEPS = [
  { key: "pending", label: "Terjadwal" },
  { key: "in-transit", label: "Dikirim" },
  { key: "delivered", label: "Diterima" },
]

function StatusStepper({ status }: { status: string }) {
  const currentIdx = STEPS.findIndex((s) => s.key === status)
  return (
    <div className="flex items-center gap-0 mt-3 mb-1">
      {STEPS.map((step, idx) => {
        const done = idx <= currentIdx
        const active = idx === currentIdx
        return (
          <div key={step.key} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all
                  ${done ? (active && status === "in-transit" ? "bg-blue-500 text-white ring-2 ring-blue-300 animate-pulse" : "bg-green-500 text-white") : "bg-gray-200 text-gray-400"}`}
              >
                {done && !active ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
              </div>
              <span className={`text-[10px] mt-1 ${done ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                {step.label}
              </span>
            </div>
            {idx < STEPS.length - 1 && (
              <div className={`h-0.5 w-10 mx-1 mb-4 transition-all ${idx < currentIdx ? "bg-green-500" : "bg-gray-200"}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}

export default function DistributionPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTab, setSelectedTab] = useState("all")
  const [distributions, setDistributions] = useState<DistributionItem[]>([])
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [isLive, setIsLive] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [syncResult, setSyncResult] = useState<string | null>(null)
  const { verified } = useDonations("admin")

  const loadDistributions = useCallback(async () => {
    try {
      const res = await adminApi.listDistributions()
      setDistributions(res.data.data as DistributionItem[])
      setError(null)
      setLastUpdated(new Date())
    } catch (err) {
      setDistributions(
        verified.map((d) => ({
          id: d.id,
          donationId: d.id,
          donor: d.donor,
          recipient: d.recipient ?? "Belum ada penerima",
          foodName: d.foodName,
          quantity: d.quantity,
          driver: "—",
          driverPhone: "—",
          status: "pending",
          pickupTime: "Belum dijadwalkan",
          deliveryTime: "-",
          distance: d.distance ?? "—",
        })),
      )
      setError(err instanceof Error ? err.message : "Memakai data lokal")
    } finally {
      setReady(true)
    }
  }, [verified])

  useEffect(() => {
    loadDistributions()

    const supabase = getSupabaseClient()
    if (supabase) {
      setIsLive(true)
      const channel = supabase
        .channel("distributions-realtime")
        .on("postgres_changes", { event: "*", schema: "public", table: "distributions" }, () => {
          loadDistributions()
        })
        .on("postgres_changes", { event: "*", schema: "public", table: "donation_requests" }, () => {
          loadDistributions()
        })
        .subscribe()
      return () => {
        supabase.removeChannel(channel)
      }
    } else {
      // Polling setiap 15 detik sebagai fallback
      const interval = setInterval(loadDistributions, 15_000)
      return () => clearInterval(interval)
    }
  }, [loadDistributions])

  const handleSchedule = async (donationId: string) => {
    try {
      await adminApi.createDistribution({ donationId })
      await loadDistributions()
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal membuat distribusi")
    }
  }

  const filteredDistributions = distributions.filter((d) => {
    const matchesSearch =
      d.foodName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.donor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.recipient.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesTab = selectedTab === "all" || d.status === selectedTab
    return matchesSearch && matchesTab
  })

  const getStatusInfo = (status: string) => {
    switch (status) {
      case "pending":
        return { label: "Terjadwal", color: "bg-amber-100 text-amber-800" }
      case "in-transit":
        return { label: "Sedang Dikirim", color: "bg-blue-100 text-blue-800" }
      case "delivered":
        return { label: "Diterima", color: "bg-green-100 text-green-800" }
      default:
        return { label: status, color: "bg-gray-100 text-gray-800" }
    }
  }

  const inTransitCount = distributions.filter((d) => d.status === "in-transit").length

  return (
    <>
      <Navbar userRole="admin" />
      <div className="min-h-screen app-canvas">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-start justify-between mb-8">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-daun">Pemantauan Distribusi</h1>
                {isLive ? (
                  <span className="flex items-center gap-1.5 text-xs font-medium text-green-700 bg-green-100 px-2 py-1 rounded-full">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse inline-block" />
                    LIVE
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-xs font-medium text-amber-700 bg-amber-100 px-2 py-1 rounded-full">
                    <Radio className="w-3 h-3" />
                    Polling 15s
                  </span>
                )}
              </div>
              <p className="text-muted-foreground">
                {inTransitCount > 0 ? (
                  <span className="text-blue-600 font-medium">{inTransitCount} pengiriman sedang berjalan</span>
                ) : (
                  "Status distribusi diperbarui secara otomatis"
                )}
              </p>
              {lastUpdated && (
                <p className="text-xs text-muted-foreground mt-1">
                  Terakhir diperbarui: {lastUpdated.toLocaleTimeString("id-ID")}
                </p>
              )}
              {error && <p className="text-sm text-amber-600 mt-2">{error}</p>}
            </div>
            <div className="flex flex-col items-end gap-1">
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={syncing}
                  onClick={async () => {
                    setSyncing(true)
                    setSyncResult(null)
                    try {
                      const res = await adminApi.syncDistances()
                      const { synced, total } = res.data.data
                      setSyncResult(`Jarak: ${synced} dari ${total} distribusi diperbarui`)
                      await loadDistributions()
                    } catch {
                      setSyncResult("Gagal sinkronisasi jarak")
                    } finally {
                      setSyncing(false)
                    }
                  }}
                >
                  {syncing ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <MapPin className="w-3.5 h-3.5 mr-1.5" />}
                  Sinkronisasi Jarak
                </Button>
                <Button size="sm" variant="outline" onClick={loadDistributions}>
                  <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
                  Refresh
                </Button>
              </div>
              {syncResult && <p className="text-xs text-muted-foreground">{syncResult}</p>}
            </div>
          </div>

          {verified.length > 0 && (
            <Card className="mb-6">
              <CardContent className="pt-6">
                <p className="text-sm font-medium mb-3">Donasi terverifikasi — buat distribusi:</p>
                <div className="flex flex-wrap gap-2">
                  {verified.map((d) => (
                    <Button key={d.id} size="sm" variant="outline" onClick={() => handleSchedule(d.id)}>
                      {d.foodName}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Cari makanan, donatur, atau penerima..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-muted-foreground text-sm">Total</p>
                <p className="text-2xl font-bold">{distributions.length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-muted-foreground text-sm">Terjadwal</p>
                <p className="text-2xl font-bold text-amber-600">
                  {distributions.filter((d) => d.status === "pending").length}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-muted-foreground text-sm">Sedang Dikirim</p>
                <p className="text-2xl font-bold text-blue-600">{inTransitCount}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-muted-foreground text-sm">Diterima</p>
                <p className="text-2xl font-bold text-green-600">
                  {distributions.filter((d) => d.status === "delivered").length}
                </p>
              </CardContent>
            </Card>
          </div>

          <Tabs value={selectedTab} onValueChange={setSelectedTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">Semua</TabsTrigger>
              <TabsTrigger value="pending">Terjadwal</TabsTrigger>
              <TabsTrigger value="in-transit">Sedang Dikirim</TabsTrigger>
              <TabsTrigger value="delivered">Diterima</TabsTrigger>
            </TabsList>

            <TabsContent value={selectedTab} className="space-y-4">
              {!ready ? (
                <Card>
                  <CardContent className="pt-12 text-center pb-12">
                    <p className="text-muted-foreground">Memuat...</p>
                  </CardContent>
                </Card>
              ) : filteredDistributions.length === 0 ? (
                <Card>
                  <CardContent className="pt-12 text-center pb-12">
                    <p className="text-muted-foreground">Belum ada distribusi</p>
                  </CardContent>
                </Card>
              ) : (
                filteredDistributions.map((dist) => {
                  const statusInfo = getStatusInfo(dist.status)
                  return (
                    <Card
                      key={dist.id}
                      className={`hover:shadow-md transition ${dist.status === "in-transit" ? "border-blue-200" : ""}`}
                    >
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-lg">{dist.foodName}</h3>
                          <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusInfo.color} flex items-center gap-1`}>
                            {dist.status === "in-transit" && (
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse inline-block" />
                            )}
                            {statusInfo.label}
                          </span>
                        </div>

                        <StatusStepper status={dist.status} />

                        <div className="grid md:grid-cols-2 gap-6 mt-4">
                          <div className="space-y-2 text-sm">
                            <p className="text-muted-foreground">{dist.quantity}</p>
                            <p>
                              <Truck className="w-4 h-4 inline mr-2 text-muted-foreground" />
                              {dist.driver} {dist.driverPhone !== "—" && `(${dist.driverPhone})`}
                            </p>
                            <p>
                              <MapPin className="w-4 h-4 inline mr-2 text-muted-foreground" />
                              Jarak: {dist.distance}
                            </p>
                            <p>
                              <Clock className="w-4 h-4 inline mr-2 text-muted-foreground" />
                              Pickup: {dist.pickupTime}
                            </p>
                          </div>
                          <div className="space-y-2 text-sm">
                            <p>
                              <span className="text-muted-foreground">Donatur:</span> {dist.donor}
                            </p>
                            <p>
                              <span className="text-muted-foreground">Penerima:</span> {dist.recipient}
                            </p>
                            <p>
                              <span className="text-muted-foreground">Waktu Diterima:</span>{" "}
                              {dist.deliveryTime === "-" ? "Belum diterima" : dist.deliveryTime}
                            </p>
                            {dist.deliveryMethod && (
                              <div className="p-3 rounded-lg bg-secondary space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <DeliveryMethodBadge method={dist.deliveryMethod} />
                                  <DeliveryStatusBadge status={dist.deliveryStatus} />
                                </div>
                                <p>
                                  <span className="text-muted-foreground">
                                    {dist.deliveryMethod === "delivery" ? "Alamat tujuan: " : "Lokasi pengambilan: "}
                                  </span>
                                  {(dist.deliveryMethod === "delivery" ? dist.deliveryAddress : dist.donorAddress) || "—"}
                                </p>
                                {dist.deliveryMethod === "delivery" && dist.recipientPhone && (
                                  <p>
                                    <span className="text-muted-foreground">Telp. penerima:</span> {dist.recipientPhone}
                                  </p>
                                )}
                                <p className="text-xs text-muted-foreground">
                                  Status diperbarui oleh donatur & dikonfirmasi oleh penerima.
                                </p>
                              </div>
                            )}
                            {!dist.deliveryMethod && dist.status === "pending" && (
                              <Button
                                className="w-full mt-4"
                                onClick={() =>
                                  adminApi.updateDistribution(dist.id, { status: "in-transit" }).then(loadDistributions)
                                }
                              >
                                <Truck className="w-4 h-4 mr-2" />
                                Mulai Pengiriman
                              </Button>
                            )}
                            {!dist.deliveryMethod && dist.status === "in-transit" && (
                              <Button
                                className="w-full mt-4"
                                variant="outline"
                                onClick={() =>
                                  adminApi.updateDistribution(dist.id, { status: "delivered" }).then(loadDistributions)
                                }
                              >
                                <CheckCircle2 className="w-4 h-4 mr-2" />
                                Tandai Terkirim
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  )
}
