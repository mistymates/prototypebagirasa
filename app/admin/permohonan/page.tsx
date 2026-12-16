"use client"

import { useCallback, useEffect, useState } from "react"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  CheckCircle2,
  X,
  Search,
  Store,
  Truck,
  Phone,
  Users,
  Loader2,
  RefreshCw,
  Radio,
  Camera,
  ShieldAlert,
  ShieldCheck,
  History,
} from "lucide-react"
import { adminApi } from "@/lib/api/admin"
import type { DonationRequest } from "@/lib/api/recipient"
import { getSupabaseClient } from "@/lib/supabase/client"
import { DeliveryMethodBadge, DeliveryStatusBadge, DeliveryStepper } from "@/components/delivery-badges"

type TabKey = "pending" | "in_progress" | "proof" | "completed" | "rejected" | "all"

function matchesTab(r: DonationRequest, tab: TabKey) {
  switch (tab) {
    case "pending":
      return r.status === "pending"
    case "in_progress":
      return r.status === "accepted" && r.deliveryStatus !== "completed"
    case "proof":
      return r.deliveryStatus === "completed" && r.proofStatus === "pending"
    case "completed":
      return r.deliveryStatus === "completed"
    case "rejected":
      return r.status === "rejected"
    default:
      return true
  }
}

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<DonationRequest[]>([])
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTab, setSelectedTab] = useState<TabKey>("pending")
  const [busyId, setBusyId] = useState<string | null>(null)
  const [isLive, setIsLive] = useState(false)

  const load = useCallback(async () => {
    try {
      const res = await adminApi.listRequests()
      setRequests(res.data.data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat permohonan")
    } finally {
      setReady(true)
    }
  }, [])

  useEffect(() => {
    load()
    const supabase = getSupabaseClient()
    if (supabase) {
      setIsLive(true)
      const channel = supabase
        .channel("requests-realtime")
        .on("postgres_changes", { event: "*", schema: "public", table: "donation_requests" }, () => load())
        .subscribe()
      return () => {
        supabase.removeChannel(channel)
      }
    }
    const interval = setInterval(load, 15_000)
    return () => clearInterval(interval)
  }, [load])

  const handleReview = async (id: string, approved: boolean) => {
    let rejectionReason: string | undefined
    if (!approved) {
      rejectionReason = window.prompt("Alasan penolakan (opsional):") ?? undefined
    }
    setBusyId(id)
    try {
      await adminApi.reviewRequest(id, { approved, rejectionReason: rejectionReason || undefined })
      await load()
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal memproses permohonan")
    } finally {
      setBusyId(null)
    }
  }

  const handleProof = async (id: string, valid: boolean) => {
    let note: string | undefined
    if (!valid) {
      note = window.prompt("Mengapa bukti tidak sesuai? (dikirim ke penerima)")?.trim()
      if (!note) return
    }
    setBusyId(id)
    try {
      await adminApi.reviewProof(id, { valid, note })
      await load()
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal menilai bukti")
    } finally {
      setBusyId(null)
    }
  }

  const q = searchQuery.toLowerCase()
  const filtered = requests.filter(
    (r) =>
      matchesTab(r, selectedTab) &&
      (r.foodName.toLowerCase().includes(q) ||
        r.donor.toLowerCase().includes(q) ||
        (r.recipientName ?? "").toLowerCase().includes(q)),
  )

  const count = (tab: TabKey) => requests.filter((r) => matchesTab(r, tab)).length

  return (
    <>
      <Navbar userRole="admin" />
      <div className="min-h-screen app-canvas">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-start justify-between mb-8">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-daun">Verifikasi Permohonan</h1>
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
                Tinjau kelayakan penerima. Permohonan yang disetujui diteruskan otomatis ke donatur.
              </p>
              {error && <p className="text-sm text-amber-600 mt-2">{error}</p>}
            </div>
            <Button size="sm" variant="outline" onClick={load}>
              <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
              Refresh
            </Button>
          </div>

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

          <Tabs value={selectedTab} onValueChange={(v) => setSelectedTab(v as TabKey)}>
            <TabsList className="grid h-auto w-full grid-cols-3 sm:grid-cols-6">
              <TabsTrigger value="pending" className="py-2">Menunggu ({count("pending")})</TabsTrigger>
              <TabsTrigger value="in_progress" className="py-2">Diproses ({count("in_progress")})</TabsTrigger>
              <TabsTrigger value="proof" className="py-2">Cek bukti ({count("proof")})</TabsTrigger>
              <TabsTrigger value="completed" className="py-2">Selesai ({count("completed")})</TabsTrigger>
              <TabsTrigger value="rejected" className="py-2">Ditolak</TabsTrigger>
              <TabsTrigger value="all" className="py-2">Semua</TabsTrigger>
            </TabsList>

            <TabsContent value={selectedTab} className="space-y-4">
              {!ready ? (
                <Card>
                  <CardContent className="pt-12 text-center pb-12">
                    <p className="text-muted-foreground">Memuat data...</p>
                  </CardContent>
                </Card>
              ) : filtered.length === 0 ? (
                <Card>
                  <CardContent className="pt-12 text-center pb-12">
                    <p className="text-muted-foreground">Tidak ada permohonan</p>
                  </CardContent>
                </Card>
              ) : (
                filtered.map((r) => {
                  const isPickup = r.deliveryMethod !== "delivery"
                  const unit = r.quantityUnit || "porsi"
                  const notEnough = r.status === "pending" && r.portionsRemaining != null && r.portionsRequested > r.portionsRemaining
                  return (
                    <Card key={r.id} className="hover:shadow-md transition">
                      <CardContent className="pt-6">
                        <div className="flex flex-col md:flex-row gap-4">
                          <div className="w-full md:w-32 h-32 bg-muted rounded-lg flex-shrink-0 overflow-hidden">
                            <img src={r.image || "/placeholder.svg"} alt={r.foodName} className="w-full h-full object-cover" />
                          </div>

                          <div className="flex-1">
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <div>
                                <h3 className="text-lg font-semibold text-foreground">{r.foodName}</h3>
                                <p className="text-sm text-muted-foreground">
                                  <span className="font-semibold text-daun">
                                    Minta {r.portionsRequested} {unit}
                                  </span>
                                  {r.portionsRemaining != null && (
                                    <> · sisa {r.portionsRemaining} dari {r.portionsTotal ?? r.quantity}</>
                                  )}{" "}
                                  · Diajukan {r.requestDate}
                                </p>
                              </div>
                              <div className="flex flex-wrap justify-end gap-2">
                                <DeliveryMethodBadge method={r.deliveryMethod} />
                                <DeliveryStatusBadge status={r.deliveryStatus} />
                              </div>
                            </div>

                            <DeliveryStepper method={r.deliveryMethod} status={r.deliveryStatus} />

                            <div className="grid md:grid-cols-2 gap-4 text-sm mt-4">
                              <div className="space-y-1">
                                <p className="text-muted-foreground font-medium">Penerima</p>
                                <p>{r.recipientName ?? "—"}</p>
                                <p className="flex items-center gap-2 text-muted-foreground">
                                  <Phone className="w-4 h-4" /> {r.recipientPhone ?? "—"}
                                </p>
                                <p className="flex items-center gap-2 text-muted-foreground">
                                  <Users className="w-4 h-4" /> {r.numberOfPeople ?? 1} orang
                                </p>
                                {r.reason && <p className="text-muted-foreground italic">“{r.reason}”</p>}
                                {r.recipientHistory && <RecipientHistory history={r.recipientHistory} />}
                              </div>
                              <div className="space-y-1">
                                <p className="text-muted-foreground font-medium">Donatur</p>
                                <p>{r.donor}</p>
                                <p className="flex items-start gap-2">
                                  {isPickup ? (
                                    <Store className="w-4 h-4 mt-0.5 flex-shrink-0 text-muted-foreground" />
                                  ) : (
                                    <Truck className="w-4 h-4 mt-0.5 flex-shrink-0 text-muted-foreground" />
                                  )}
                                  <span>
                                    <span className="text-muted-foreground">
                                      {isPickup ? "Diambil penerima di alamat donatur: " : "Dikirim donatur ke: "}
                                    </span>
                                    {(isPickup ? r.donorAddress : r.deliveryAddress) || "—"}
                                  </span>
                                </p>
                                {r.deliveryNotes && (
                                  <p className="text-muted-foreground">Catatan: {r.deliveryNotes}</p>
                                )}
                              </div>
                            </div>

                            {r.proofPhotoUrl && (
                              <ProofPanel
                                request={r}
                                busy={busyId === r.id}
                                onReview={(valid) => handleProof(r.id, valid)}
                              />
                            )}

                            {r.rejectionReason && r.status === "rejected" && (
                              <p className="text-sm text-red-600 mt-3">Alasan: {r.rejectionReason}</p>
                            )}

                            {r.status === "pending" && (
                              <div className="flex flex-wrap items-center gap-2 mt-4">
                                <Button
                                  size="sm"
                                  className="gap-2"
                                  disabled={busyId === r.id || notEnough}
                                  onClick={() => handleReview(r.id, true)}
                                >
                                  {busyId === r.id ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <CheckCircle2 className="w-4 h-4" />
                                  )}
                                  Setujui & Teruskan ke Donatur
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="gap-2 text-red-600 bg-transparent"
                                  disabled={busyId === r.id}
                                  onClick={() => handleReview(r.id, false)}
                                >
                                  <X className="w-4 h-4" />
                                  Tolak
                                </Button>
                                {notEnough && (
                                  <p className="text-sm text-orange-700">
                                    Sisa porsi tidak cukup untuk permohonan ini.
                                  </p>
                                )}
                              </div>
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

/** Ringkasan riwayat penerima, membantu admin menilai permohonan baru */
function RecipientHistory({ history }: { history: NonNullable<DonationRequest["recipientHistory"]> }) {
  const flagged = history.proofInvalid > 0
  return (
    <p
      className={`mt-2 flex items-start gap-2 rounded-lg px-2.5 py-1.5 text-xs ${
        flagged ? "bg-orange-50 text-orange-800" : "bg-sage-soft text-hijau"
      }`}
    >
      {flagged ? <ShieldAlert className="mt-0.5 size-3.5 shrink-0" /> : <History className="mt-0.5 size-3.5 shrink-0" />}
      <span>
        Rekam jejak: {history.total} permohonan · {history.completed} selesai · {history.proofValid} bukti sesuai
        {flagged && <strong> · {history.proofInvalid} bukti tidak sesuai</strong>}
      </span>
    </p>
  )
}

const PROOF_LABEL = {
  pending: { text: "Menunggu dicek", className: "bg-amber-100 text-amber-800" },
  valid: { text: "Bukti sesuai", className: "bg-green-100 text-green-800" },
  invalid: { text: "Bukti tidak sesuai", className: "bg-orange-100 text-orange-800" },
} as const

/** Foto bukti penyaluran + penilaian admin */
function ProofPanel({
  request: r,
  busy,
  onReview,
}: {
  request: DonationRequest
  busy: boolean
  onReview: (valid: boolean) => void
}) {
  const status = PROOF_LABEL[r.proofStatus ?? "pending"]
  const claimed = r.numberOfPeople ?? 1
  const served = r.peopleServed
  const fewer = served != null && served < claimed

  return (
    <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-border/80 bg-secondary/60 p-4 sm:flex-row">
      <a
        href={r.proofPhotoUrl}
        target="_blank"
        rel="noreferrer"
        className="block h-36 w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:w-48"
        aria-label="Buka foto bukti ukuran penuh"
      >
        <img src={r.proofPhotoUrl} alt={`Bukti penyaluran ${r.foodName}`} className="h-full w-full object-cover" />
      </a>
      <div className="flex-1 space-y-2 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 font-semibold text-daun">
            <Camera className="size-4" /> Bukti penyaluran
          </span>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${status.className}`}>{status.text}</span>
        </div>
        <p>
          Melayani <strong>{served ?? "—"} orang</strong>{" "}
          <span className="text-muted-foreground">(saat mengajukan: {claimed} orang)</span>
        </p>
        {fewer && (
          <p className="text-orange-700">Jumlah orang yang dilayani lebih sedikit dari yang diajukan.</p>
        )}
        {r.proofStatus === "invalid" && r.proofNote && (
          <p className="text-orange-700">Catatan admin: {r.proofNote}</p>
        )}
        {r.proofStatus === "pending" && (
          <div className="flex flex-wrap gap-2 pt-1">
            <Button size="sm" className="gap-2" disabled={busy} onClick={() => onReview(true)}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : <ShieldCheck className="size-4" />}
              Bukti sesuai
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="gap-2 bg-transparent text-orange-700"
              disabled={busy}
              onClick={() => onReview(false)}
            >
              <ShieldAlert className="size-4" />
              Bukti tidak sesuai
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
