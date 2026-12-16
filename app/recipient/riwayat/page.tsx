"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { Card, CardContent } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, CheckCircle2 } from "lucide-react"
import { recipientApi, type DonationRequest } from "@/lib/api/recipient"
import { useAuth } from "@/lib/hooks/use-auth"
import { DeliveryMethodBadge, DeliveryStatusBadge } from "@/components/delivery-badges"

export default function RecipientHistoryPage() {
  const searchParams = useSearchParams()
  const isSuccess = searchParams.get("success") === "true"
  const { userRole, userName } = useAuth()
  const [items, setItems] = useState<DonationRequest[]>([])
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    recipientApi
      .listRequests({ deliveryStatus: "completed" })
      .then((res) => setItems(res.data.data))
      .catch((err) => setError(err.message))
      .finally(() => setReady(true))
  }, [])

  return (
    <>
      <Navbar userRole={userRole} userName={userName} />
      <div className="min-h-screen app-canvas">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link
            href="/recipient/permohonan"
            className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card px-3.5 py-1.5 text-sm font-medium text-daun shadow-sm transition hover:border-sage mb-5"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Permohonan
          </Link>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-daun mb-2">Riwayat Donasi Diterima</h1>
          <p className="text-muted-foreground mb-8">Donasi yang sudah Anda konfirmasi diterima</p>

          {isSuccess && (
            <Alert className="mb-6 bg-green-50 border-green-200">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                Terima kasih! Penerimaan donasi berhasil dikonfirmasi.
              </AlertDescription>
            </Alert>
          )}

          {error && (
            <Alert className="mb-6" variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            {!ready ? (
              <Card>
                <CardContent className="pt-12 text-center pb-12">
                  <p className="text-muted-foreground">Memuat riwayat...</p>
                </CardContent>
              </Card>
            ) : items.length === 0 ? (
              <Card>
                <CardContent className="pt-12 text-center pb-12">
                  <p className="text-muted-foreground">Belum ada donasi yang selesai diterima</p>
                </CardContent>
              </Card>
            ) : (
              items.map((item) => (
                <Card key={item.id}>
                  <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row gap-4">
                      <div className="w-24 h-24 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                        <img
                          src={item.image || "/placeholder.svg"}
                          alt={item.foodName}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start gap-2 mb-2">
                          <div>
                            <h3 className="font-semibold text-lg">{item.foodName}</h3>
                            <p className="text-sm text-muted-foreground">
                              {item.donor} • {item.portionsRequested} {item.quantityUnit || "porsi"}
                            </p>
                          </div>
                          <div className="flex flex-wrap justify-end gap-2">
                            <DeliveryMethodBadge method={item.deliveryMethod} />
                            <DeliveryStatusBadge status={item.deliveryStatus} />
                          </div>
                        </div>
                        {item.proofStatus && (
                          <p
                            className={`mb-2 rounded-lg px-2.5 py-1.5 text-sm ${
                              item.proofStatus === "invalid"
                                ? "bg-orange-50 text-orange-800"
                                : item.proofStatus === "valid"
                                  ? "bg-sage-soft text-hijau"
                                  : "bg-amber-50 text-amber-800"
                            }`}
                          >
                            {item.proofStatus === "invalid"
                              ? `Bukti penyaluran dinilai tidak sesuai${item.proofNote ? `: ${item.proofNote}` : ""}`
                              : item.proofStatus === "valid"
                                ? `Bukti penyaluran diterima admin · melayani ${item.peopleServed ?? "—"} orang`
                                : "Bukti penyaluran sedang dicek admin"}
                          </p>
                        )}
                        <div className="text-sm text-muted-foreground space-y-1">
                          <p>Diajukan: {item.requestDate}</p>
                          {item.completedDate && <p>Diterima: {item.completedDate}</p>}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  )
}
