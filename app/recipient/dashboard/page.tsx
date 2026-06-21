"use client"

import { useEffect, useState } from "react"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"
import { Heart, MapPin, Calendar, Users, TrendingUp, ArrowRight, Loader2, AlertCircle } from "lucide-react"
import { recipientApi, type DonationRequest } from "@/lib/api/recipient"
import { useAuth } from "@/lib/hooks/use-auth"
import type { Donation } from "@/lib/donations/types"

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

  const stats = [
    { label: "Donasi Diterima", value: loadingRequests ? "..." : String(receivedCount), icon: Heart, color: "text-red-600" },
    { label: "Permohonan Aktif", value: loadingRequests ? "..." : String(activeCount), icon: Users, color: "text-blue-600" },
    { label: "Total Permohonan", value: loadingRequests ? "..." : String(requests.length), icon: TrendingUp, color: "text-green-600" },
  ]

  return (
    <>
      <Navbar userRole={userRole} userName={userName} />
      <div className="min-h-screen bg-secondary">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Dashboard Penerima</h1>
              <p className="text-muted-foreground">Temukan donasi makanan di sekitar Anda</p>
            </div>
            <Link href="/recipient/permohonan">
              <Button className="mt-4 sm:mt-0 bg-transparent" variant="outline">
                <Heart className="w-4 h-4 mr-2" />
                Ajukan Permohonan
              </Button>
            </Link>
          </div>

          {/* Stats Grid */}
          <div className="grid md:grid-cols-3 gap-4 mb-8">
            {stats.map((stat, idx) => {
              const Icon = stat.icon
              return (
                <Card key={idx}>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">{stat.label}</p>
                        <p className="text-2xl font-bold text-foreground mt-1">{stat.value}</p>
                      </div>
                      <Icon className={`w-8 h-8 ${stat.color} opacity-20`} />
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* Tabs */}
          <Tabs defaultValue="available" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="available">Donasi Tersedia</TabsTrigger>
              <TabsTrigger value="history">Riwayat Permohonan</TabsTrigger>
            </TabsList>

            {/* Available Donations */}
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
                  <CardContent className="pt-6">
                    <div className="text-center py-12">
                      <Heart className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                      <p className="text-muted-foreground">Belum ada donasi tersedia saat ini</p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {availableDonations.map((donation) => (
                    <Card key={donation.id} className="hover:shadow-md transition">
                      <CardContent className="pt-6">
                        <div className="flex gap-4">
                          <div className="w-24 h-24 bg-muted rounded-lg flex-shrink-0 overflow-hidden">
                            <img
                              src={donation.image || "/placeholder.svg"}
                              alt={donation.foodName}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <h4 className="font-semibold text-foreground text-lg">{donation.foodName}</h4>
                                <p className="text-sm text-muted-foreground">{donation.donor}</p>
                              </div>
                              <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded-full">
                                {donation.expiryDate}
                              </span>
                            </div>
                            <div className="grid grid-cols-3 gap-3 text-sm mb-3">
                              <div className="flex items-center gap-1">
                                <Heart className="w-4 h-4 text-muted-foreground" />
                                <span className="text-muted-foreground">{donation.quantity}</span>
                              </div>
                              {donation.distance && (
                                <div className="flex items-center gap-1">
                                  <MapPin className="w-4 h-4 text-muted-foreground" />
                                  <span className="text-muted-foreground">{donation.distance}</span>
                                </div>
                              )}
                              <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4 text-muted-foreground" />
                                <span className="text-muted-foreground">{donation.location}</span>
                              </div>
                            </div>
                            <Link href={`/recipient/donasi/${donation.id}`}>
                              <Button size="sm" className="w-full sm:w-auto">
                                Ajukan Permohonan <ArrowRight className="w-4 h-4 ml-2" />
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* History */}
            <TabsContent value="history">
              {loadingRequests ? (
                <div className="flex items-center justify-center py-16">
                  <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                </div>
              ) : requests.length === 0 ? (
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center py-12">
                      <Heart className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                      <p className="text-muted-foreground">Belum ada riwayat permohonan</p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {requests.map((req) => (
                    <Card key={req.id} className="hover:shadow-md transition">
                      <CardContent className="pt-6">
                        <div className="flex gap-4">
                          <div className="w-20 h-20 bg-muted rounded-lg flex-shrink-0 overflow-hidden">
                            <img
                              src={req.image || "/placeholder.svg"}
                              alt={req.foodName}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-1">
                              <h4 className="font-semibold text-foreground">{req.foodName}</h4>
                              <StatusBadge status={req.status} />
                            </div>
                            <p className="text-sm text-muted-foreground mb-1">{req.donor}</p>
                            <p className="text-xs text-muted-foreground">{req.requestDate}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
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
    <span className={`text-xs px-2 py-1 rounded-full font-medium ${s.className}`}>
      {s.label}
    </span>
  )
}
