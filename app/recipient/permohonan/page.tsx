"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Search, Eye, Clock, CheckCircle2, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"
import { recipientApi, type DonationRequest } from "@/lib/api/recipient"
import { useAuth } from "@/lib/hooks/use-auth"

export default function RequestsPage() {
  const searchParams = useSearchParams()
  const isSuccess = searchParams.get("success") === "true"
  const { userRole, userName } = useAuth()
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState("all")
  const [requests, setRequests] = useState<DonationRequest[]>([])
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    recipientApi
      .listRequests()
      .then((res) => setRequests(res.data.data))
      .catch((err) => setError(err.message))
      .finally(() => setReady(true))
  }, [isSuccess])

  const getStatusInfo = (status: string) => {
    const statusMap: Record<string, { color: string; label: string; icon: React.ReactNode }> = {
      pending: {
        color: "bg-amber-100 text-amber-800",
        label: "Menunggu",
        icon: <Clock className="w-4 h-4" />,
      },
      accepted: {
        color: "bg-green-100 text-green-800",
        label: "Diterima",
        icon: <CheckCircle2 className="w-4 h-4" />,
      },
      rejected: {
        color: "bg-red-100 text-red-800",
        label: "Ditolak",
        icon: <AlertCircle className="w-4 h-4" />,
      },
    }
    return statusMap[status] || statusMap.pending
  }

  const filteredRequests = requests.filter((r) => {
    const matchesSearch =
      r.foodName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.donor.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesTab = activeTab === "all" || r.status === activeTab
    return matchesSearch && matchesTab
  })

  return (
    <>
      <Navbar userRole={userRole} userName={userName} />
      <div className="min-h-screen bg-secondary">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link
            href="/recipient/dashboard"
            className="inline-flex items-center gap-2 text-primary hover:underline mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali
          </Link>

          <h1 className="text-3xl font-bold text-foreground mb-2">Permohonan Saya</h1>
          <p className="text-muted-foreground mb-8">Pantau status permohonan donasi Anda</p>

          {isSuccess && (
            <Alert className="mb-6 bg-green-50 border-green-200">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                Permohonan berhasil diajukan! Menunggu persetujuan admin.
              </AlertDescription>
            </Alert>
          )}

          {error && (
            <Alert className="mb-6" variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  placeholder="Cari makanan atau donatur..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-10 pl-10 pr-3 rounded-md border border-input bg-background"
                />
              </div>
            </CardContent>
          </Card>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">Semua</TabsTrigger>
              <TabsTrigger value="pending">Menunggu</TabsTrigger>
              <TabsTrigger value="accepted">Diterima</TabsTrigger>
              <TabsTrigger value="rejected">Ditolak</TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="space-y-4 mt-4">
              {!ready ? (
                <Card>
                  <CardContent className="pt-12 text-center pb-12">
                    <p className="text-muted-foreground">Memuat permohonan...</p>
                  </CardContent>
                </Card>
              ) : filteredRequests.length === 0 ? (
                <Card>
                  <CardContent className="pt-12 text-center pb-12">
                    <p className="text-muted-foreground">Tidak ada permohonan</p>
                  </CardContent>
                </Card>
              ) : (
                filteredRequests.map((request) => {
                  const statusInfo = getStatusInfo(request.status)
                  return (
                    <Card key={request.id}>
                      <CardContent className="pt-6">
                        <div className="flex flex-col md:flex-row gap-4">
                          <div className="w-24 h-24 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                            <img
                              src={request.image || "/placeholder.svg"}
                              alt={request.foodName}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <h3 className="font-semibold text-lg">{request.foodName}</h3>
                                <p className="text-sm text-muted-foreground">
                                  {request.donor} • {request.quantity}
                                </p>
                              </div>
                              <span
                                className={`text-xs px-2 py-1 rounded-full flex items-center gap-1 ${statusInfo.color}`}
                              >
                                {statusInfo.icon}
                                {statusInfo.label}
                              </span>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              Diajukan: {request.requestDate}
                            </p>
                            {request.status === "accepted" && (
                              <Link href={`/recipient/konfirmasi/${request.id}`}>
                                <Button size="sm">Konfirmasi Penerimaan</Button>
                              </Link>
                            )}
                            {request.status === "rejected" && request.rejectionReason && (
                              <p className="text-sm text-red-600">Alasan: {request.rejectionReason}</p>
                            )}
                          </div>
                          <Button size="sm" variant="outline" className="bg-transparent">
                            <Eye className="w-4 h-4" />
                          </Button>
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
