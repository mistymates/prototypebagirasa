"use client"

import type React from "react"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Search, Eye, Clock, CheckCircle2, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"

export default function RequestsPage() {
  const searchParams = useSearchParams()
  const isSuccess = searchParams.get("success") === "true"
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState("all")

  const requests = [
    {
      id: 1,
      foodName: "Nasi Kuning",
      donor: "Restoran Mak Cik",
      quantity: "10 porsi",
      status: "accepted",
      requestDate: "15 Nov 2024",
      expiryDate: "15 Nov 2024, 18:00",
      pickupTime: "16:00 - 18:00",
      image: "/food-donation.jpg",
    },
    {
      id: 2,
      foodName: "Sup Ayam",
      donor: "Dapur Bersama",
      quantity: "20 porsi",
      status: "pending",
      requestDate: "14 Nov 2024",
      expiryDate: "14 Nov 2024, 21:00",
      pickupTime: "Menunggu konfirmasi",
      image: "/bowl-of-comforting-soup.png",
    },
    {
      id: 3,
      foodName: "Roti Tawar",
      donor: "Bakery Roti Asli",
      quantity: "50 biji",
      status: "rejected",
      requestDate: "13 Nov 2024",
      reason: "Stok tidak mencukup",
      image: "/placeholder.svg",
    },
  ]

  const getStatusInfo = (status: string) => {
    const statusMap: Record<string, { color: string; label: string; icon: React.ReactNode }> = {
      pending: {
        color: "bg-amber-100 text-amber-800",
        label: "Menunggu",
        icon: <Clock className="w-5 h-5" />,
      },
      accepted: {
        color: "bg-green-100 text-green-800",
        label: "Diterima",
        icon: <CheckCircle2 className="w-5 h-5" />,
      },
      rejected: {
        color: "bg-red-100 text-red-800",
        label: "Ditolak",
        icon: <AlertCircle className="w-5 h-5" />,
      },
    }
    return statusMap[status] || statusMap.pending
  }

  const filteredRequests = requests.filter((r) => {
    const matchesSearch =
      r.foodName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.donor.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter = activeTab === "all" || r.status === activeTab
    return matchesSearch && matchesFilter
  })

  return (
    <>
      <Navbar userRole="recipient" userName="Budi Santoso" />
      <div className="min-h-screen bg-secondary">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <Link
              href="/recipient/dashboard"
              className="inline-flex items-center gap-2 text-primary hover:underline mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali
            </Link>
            <h1 className="text-3xl font-bold text-foreground">Permohonan Donasi Saya</h1>
            <p className="text-muted-foreground">Kelola permohonan donasi Anda</p>
          </div>

          {/* Success Alert */}
          {isSuccess && (
            <Alert className="mb-6 bg-green-50 border-green-200">
              <AlertCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                Permohonan berhasil diajukan! Admin akan meninjau dalam beberapa saat.
              </AlertDescription>
            </Alert>
          )}

          {/* Search */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Cari berdasarkan makanan atau donor..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-input rounded-md bg-background text-foreground"
                />
              </div>
            </CardContent>
          </Card>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">Semua</TabsTrigger>
              <TabsTrigger value="pending">Menunggu</TabsTrigger>
              <TabsTrigger value="accepted">Diterima</TabsTrigger>
              <TabsTrigger value="rejected">Ditolak</TabsTrigger>
            </TabsList>

            {/* Content */}
            <TabsContent value={activeTab} className="space-y-4">
              {filteredRequests.length === 0 ? (
                <Card>
                  <CardContent className="pt-12 text-center pb-12">
                    <p className="text-muted-foreground">Tidak ada permohonan ditemukan</p>
                  </CardContent>
                </Card>
              ) : (
                filteredRequests.map((request) => {
                  const statusInfo = getStatusInfo(request.status)
                  return (
                    <Card key={request.id} className="hover:shadow-md transition">
                      <CardContent className="pt-6">
                        <div className="flex flex-col md:flex-row gap-4">
                          {/* Image */}
                          <div className="w-full md:w-32 h-32 bg-muted rounded-lg flex-shrink-0 overflow-hidden">
                            <img
                              src={request.image || "/placeholder.svg"}
                              alt={request.foodName}
                              className="w-full h-full object-cover"
                            />
                          </div>

                          {/* Content */}
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <h3 className="text-lg font-semibold text-foreground">{request.foodName}</h3>
                                <p className="text-sm text-muted-foreground">
                                  {request.donor} • {request.quantity}
                                </p>
                              </div>
                              <span
                                className={`flex items-center gap-1 text-xs px-3 py-1 rounded-full font-medium ${statusInfo.color}`}
                              >
                                {statusInfo.icon}
                                {statusInfo.label}
                              </span>
                            </div>

                            {request.status === "accepted" ? (
                              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm mb-4">
                                <div>
                                  <p className="text-muted-foreground">Tanggal Kedaluwarsa</p>
                                  <p className="font-medium">{request.expiryDate}</p>
                                </div>
                                <div>
                                  <p className="text-muted-foreground">Waktu Pickup</p>
                                  <p className="font-medium">{request.pickupTime}</p>
                                </div>
                                <div>
                                  <p className="text-muted-foreground">Tanggal Permohonan</p>
                                  <p className="font-medium">{request.requestDate}</p>
                                </div>
                              </div>
                            ) : request.status === "rejected" ? (
                              <div className="text-sm mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                                <p className="text-red-800">
                                  <strong>Alasan Penolakan:</strong> {(request as any).reason}
                                </p>
                              </div>
                            ) : (
                              <div className="text-sm mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                                <p className="text-amber-800">Permohonan Anda sedang ditinjau oleh admin</p>
                              </div>
                            )}

                            {/* Action Buttons */}
                            <div className="flex flex-wrap gap-2">
                              <Link href={`/recipient/permohonan/${request.id}`}>
                                <Button size="sm" variant="outline">
                                  <Eye className="w-4 h-4 mr-2" />
                                  Lihat Detail
                                </Button>
                              </Link>

                              {request.status === "accepted" && (
                                <Link href={`/recipient/konfirmasi/${request.id}`}>
                                  <Button size="sm">Konfirmasi Penerimaan</Button>
                                </Link>
                              )}
                            </div>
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
