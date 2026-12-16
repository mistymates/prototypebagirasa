"use client"

import { useCallback, useEffect, useState } from "react"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle2, Loader2, MapPin, PackageCheck, Phone, RefreshCw, Store, Truck, User, Users } from "lucide-react"
import { donorApi, type DonorDeliveryAction } from "@/lib/api/donor"
import type { DonationRequest } from "@/lib/api/recipient"
import { useAuth } from "@/lib/hooks/use-auth"
import { DeliveryMethodBadge, DeliveryStatusBadge, DeliveryStepper } from "@/components/delivery-badges"

type ActionDef = { status: DonorDeliveryAction; label: string; icon: typeof Truck; variant?: "outline" }

/** Tombol aksi yang tersedia untuk donatur per metode & status saat ini */
function getActions(r: DonationRequest): ActionDef[] {
  if (r.deliveryMethod === "delivery") {
    if (r.deliveryStatus === "awaiting_donor") return [{ status: "in_transit", label: "Tandai Sedang Dikirim", icon: Truck }]
    if (r.deliveryStatus === "in_transit") return [{ status: "delivered", label: "Sudah Dikirim", icon: PackageCheck }]
    return []
  }
  if (r.deliveryStatus === "awaiting_donor")
    return [
      { status: "ready_for_pickup", label: "Siap Diambil", icon: Store },
      { status: "picked_up", label: "Sudah Diambil Penerima", icon: CheckCircle2, variant: "outline" },
    ]
  if (r.deliveryStatus === "ready_for_pickup")
    return [{ status: "picked_up", label: "Sudah Diambil Penerima", icon: CheckCircle2 }]
  return []
}

export default function DonorIncomingRequestsPage() {
  const { userName } = useAuth()
  const [requests, setRequests] = useState<DonationRequest[]>([])
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [tab, setTab] = useState<"active" | "done">("active")

  const load = useCallback(async () => {
    try {
      const res = await donorApi.listRequests()
      setRequests(res.data.data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat permintaan")
    } finally {
      setReady(true)
    }
  }, [])

  useEffect(() => {
    load()
    const interval = setInterval(load, 15_000)
    return () => clearInterval(interval)
  }, [load])

  const handleAction = async (id: string, status: DonorDeliveryAction) => {
    setBusyId(id)
    try {
      await donorApi.updateRequestDelivery(id, { deliveryStatus: status })
      await load()
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal memperbarui status")
    } finally {
      setBusyId(null)
    }
  }

  const isDone = (r: DonationRequest) => ["picked_up", "delivered", "completed"].includes(r.deliveryStatus)
  const active = requests.filter((r) => !isDone(r))
  const done = requests.filter(isDone)
  const items = tab === "active" ? active : done

  return (
    <>
      <Navbar userRole="donor" />
      <div className="min-h-screen app-canvas">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-start justify-between mb-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-daun">Permintaan Masuk</h1>
              <p className="text-muted-foreground">
                Halo, {userName}! Berikut permohonan penerima yang sudah disetujui admin.
              </p>
            </div>
            <Button size="sm" variant="outline" onClick={load}>
              <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
              Refresh
            </Button>
          </div>

          {error && (
            <Alert className="mb-6" variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Tabs value={tab} onValueChange={(v) => setTab(v as "active" | "done")}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="active">Perlu Tindakan ({active.length})</TabsTrigger>
              <TabsTrigger value="done">Sudah Diserahkan ({done.length})</TabsTrigger>
            </TabsList>

            <TabsContent value={tab} className="space-y-4 mt-4">
              {!ready ? (
                <Card>
                  <CardContent className="pt-12 text-center pb-12">
                    <p className="text-muted-foreground">Memuat...</p>
                  </CardContent>
                </Card>
              ) : items.length === 0 ? (
                <Card>
                  <CardContent className="pt-12 text-center pb-12">
                    <p className="text-muted-foreground">
                      {tab === "active" ? "Tidak ada permintaan yang perlu ditindaklanjuti" : "Belum ada donasi yang diserahkan"}
                    </p>
                  </CardContent>
                </Card>
              ) : (
                items.map((r) => {
                  const isDelivery = r.deliveryMethod === "delivery"
                  const actions = getActions(r)
                  return (
                    <Card key={r.id} className={isDelivery ? "border-sky-200" : "border-purple-200"}>
                      <CardContent className="pt-6">
                        <div className="flex flex-col md:flex-row gap-4">
                          <div className="w-full md:w-28 h-28 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                            <img src={r.image || "/placeholder.svg"} alt={r.foodName} className="w-full h-full object-cover" />
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between items-start gap-2 mb-2">
                              <div>
                                <h3 className="font-semibold text-lg">{r.foodName}</h3>
                                <p className="text-sm text-muted-foreground">
                                  <span className="font-semibold text-daun">
                                    Siapkan {r.portionsRequested} {r.quantityUnit || "porsi"}
                                  </span>{" "}
                                  dari {r.quantity} · Disetujui {r.reviewedDate ?? "—"}
                                </p>
                              </div>
                              <div className="flex flex-wrap justify-end gap-2">
                                <DeliveryMethodBadge method={r.deliveryMethod} />
                                <DeliveryStatusBadge status={r.deliveryStatus} />
                              </div>
                            </div>

                            <DeliveryStepper method={r.deliveryMethod} status={r.deliveryStatus} />

                            <div className="mt-4 p-4 rounded-lg bg-secondary text-sm space-y-2">
                              {isDelivery ? (
                                <>
                                  <p className="font-medium flex items-center gap-2">
                                    <Truck className="w-4 h-4" /> Kirim ke alamat penerima
                                  </p>
                                  <p className="flex items-start gap-2">
                                    <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-muted-foreground" />
                                    <span className="font-medium">{r.deliveryAddress || "Alamat belum tersedia"}</span>
                                  </p>
                                </>
                              ) : (
                                <>
                                  <p className="font-medium flex items-center gap-2">
                                    <Store className="w-4 h-4" /> Penerima akan mengambil ke alamat Anda
                                  </p>
                                  <p className="flex items-start gap-2 text-muted-foreground">
                                    <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                    {r.donorAddress || "—"}
                                  </p>
                                </>
                              )}
                              <p className="flex items-center gap-2">
                                <User className="w-4 h-4 text-muted-foreground" /> {r.recipientName ?? "Penerima"}
                              </p>
                              <p className="flex items-center gap-2">
                                <Phone className="w-4 h-4 text-muted-foreground" />
                                {r.recipientPhone ? (
                                  <a href={`tel:${r.recipientPhone}`} className="text-primary hover:underline">
                                    {r.recipientPhone}
                                  </a>
                                ) : (
                                  "—"
                                )}
                              </p>
                              <p className="flex items-center gap-2 text-muted-foreground">
                                <Users className="w-4 h-4" /> Untuk {r.numberOfPeople ?? 1} orang
                              </p>
                              {r.deliveryNotes && <p className="text-muted-foreground">Catatan: {r.deliveryNotes}</p>}
                            </div>

                            {r.proofPhotoUrl && (
                              <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-border/80 bg-sage-soft/50 p-3 sm:flex-row sm:items-center">
                                <a
                                  href={r.proofPhotoUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="block h-28 w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:w-40"
                                  aria-label="Buka foto bukti ukuran penuh"
                                >
                                  <img src={r.proofPhotoUrl} alt={`Bukti penyaluran ${r.foodName}`} className="h-full w-full object-cover" />
                                </a>
                                <div className="text-sm">
                                  <p className="font-semibold text-daun">Donasi Anda sudah tersalurkan</p>
                                  <p className="text-muted-foreground">
                                    {r.recipientName ?? "Penerima"} melayani {r.peopleServed ?? "—"} orang dengan donasi ini.
                                  </p>
                                </div>
                              </div>
                            )}

                            {actions.length > 0 ? (
                              <div className="flex flex-wrap gap-2 mt-4">
                                {actions.map((a) => {
                                  const Icon = a.icon
                                  return (
                                    <Button
                                      key={a.status}
                                      size="sm"
                                      variant={a.variant}
                                      className={a.variant === "outline" ? "bg-transparent" : undefined}
                                      disabled={busyId === r.id}
                                      onClick={() => handleAction(r.id, a.status)}
                                    >
                                      {busyId === r.id ? (
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                      ) : (
                                        <Icon className="w-4 h-4 mr-2" />
                                      )}
                                      {a.label}
                                    </Button>
                                  )
                                })}
                              </div>
                            ) : (
                              <p className="text-xs text-muted-foreground mt-4">
                                {r.deliveryStatus === "completed"
                                  ? `Penerima sudah mengonfirmasi donasi diterima${r.completedDate ? ` (${r.completedDate})` : ""}.`
                                  : "Menunggu penerima mengonfirmasi donasi diterima."}
                              </p>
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
