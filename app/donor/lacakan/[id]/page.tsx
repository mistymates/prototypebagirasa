"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, MapPin, Users, CheckCircle2, Clock } from "lucide-react"
import Link from "next/link"
import { donorApi } from "@/lib/api/donor"
import { useAuth } from "@/lib/hooks/use-auth"
import type { Donation } from "@/lib/donations/types"

interface TrackingStep {
  step?: number
  status: string
  time: string
  completed: boolean
}

export default function TrackingPage() {
  const params = useParams<{ id: string }>()
  const donationId = Array.isArray(params.id) ? params.id[0] : params.id
  const { userRole, userName } = useAuth()
  const [donation, setDonation] = useState<Donation | null>(null)
  const [timeline, setTimeline] = useState<TrackingStep[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!donationId) return
    donorApi
      .getDonation(donationId)
      .then((res) => {
        const data = res.data.data
        setDonation(data)
        const steps = (data as Donation & { tracking?: TrackingStep[] }).tracking
        if (steps?.length) {
          setTimeline(
            steps.map((s, i) => ({
              step: i + 1,
              status: s.status,
              time: s.time,
              completed: s.completed,
            })),
          )
        } else {
          setTimeline(buildFallbackTimeline(data.status))
        }
      })
      .catch((err) => {
        setError(err.message)
        setTimeline([])
      })
      .finally(() => setLoading(false))
  }, [donationId])

  if (loading) {
    return (
      <>
        <Navbar userRole={userRole} userName={userName} />
        <div className="min-h-screen app-canvas flex items-center justify-center">
          <p className="text-muted-foreground">Memuat pelacakan...</p>
        </div>
      </>
    )
  }

  if (error || !donation) {
    return (
      <>
        <Navbar userRole={userRole} userName={userName} />
        <div className="min-h-screen app-canvas p-8">
          <p className="text-red-600">{error || "Donasi tidak ditemukan"}</p>
          <Link href="/donor/riwayat" className="text-primary underline mt-4 inline-block">
            Kembali
          </Link>
        </div>
      </>
    )
  }

  return (
    <>
      <Navbar userRole={userRole} userName={userName} />
      <div className="min-h-screen app-canvas">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link href="/donor/riwayat" className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card px-3.5 py-1.5 text-sm font-medium text-daun shadow-sm transition hover:border-sage mb-5">
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Riwayat
          </Link>

          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-daun">Lacak Donasi</h1>
            <p className="text-muted-foreground">Status: {donation.status}</p>
          </div>

          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row gap-6">
                <div className="w-full md:w-48 h-48 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                  <img
                    src={donation.image || "/placeholder.svg"}
                    alt={donation.foodName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 space-y-3">
                  <h2 className="text-2xl font-bold">{donation.foodName}</h2>
                  <p className="text-muted-foreground">{donation.quantity}</p>
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="w-4 h-4" />
                    {donation.location}
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="w-4 h-4" />
                    Penerima: {donation.recipient ?? "—"}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Timeline Pengiriman</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {timeline.map((item, index) => (
                  <div key={item.step} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          item.completed ? "bg-green-500 text-white" : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {item.completed ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : (
                          <Clock className="w-5 h-5" />
                        )}
                      </div>
                      {index < timeline.length - 1 && (
                        <div className={`w-0.5 h-12 ${item.completed ? "bg-green-500" : "bg-muted"}`} />
                      )}
                    </div>
                    <div className="pb-8">
                      <p className="font-semibold">{item.status}</p>
                      <p className="text-sm text-muted-foreground">{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}

function buildFallbackTimeline(status: string): TrackingStep[] {
  const steps = [
    { status: "Donasi Diterima", completed: true, time: "—" },
    { status: "Terverifikasi Admin", completed: ["verified", "dikirim", "diterima"].includes(status), time: "—" },
    { status: "Pickup Driver", completed: ["dikirim", "diterima"].includes(status), time: "—" },
    { status: "Sedang Dikirim", completed: ["dikirim", "diterima"].includes(status), time: "—" },
    { status: "Diterima Penerima", completed: status === "diterima", time: "—" },
  ]
  return steps.map((s, i) => ({ step: i + 1, ...s }))
}
