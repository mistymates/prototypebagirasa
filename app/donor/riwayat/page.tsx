"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Search, Trash2, Edit2, Eye, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"

export default function DonationHistoryPage() {
  const searchParams = useSearchParams()
  const isSuccess = searchParams.get("success") === "true"
  const [searchQuery, setSearchQuery] = useState("")
  const [filter, setFilter] = useState("all")

  const donations = [
    {
      id: 1,
      foodName: "Nasi Goreng",
      quantity: "20 porsi",
      status: "diterima",
      date: "15 Nov 2024",
      recipient: "Shelter ABC",
      expiryDate: "15 Nov 2024",
      location: "Jakarta Pusat",
      image: "/food-donation.jpg",
    },
    {
      id: 2,
      foodName: "Soto Ayam",
      quantity: "30 porsi",
      status: "dikirim",
      date: "14 Nov 2024",
      recipient: "Panti Asuhan XYZ",
      expiryDate: "14 Nov 2024",
      location: "Jakarta Timur",
      image: "/bowl-of-comforting-soup.png",
    },
    {
      id: 3,
      foodName: "Buah Segar",
      quantity: "15 kg",
      status: "verified",
      date: "13 Nov 2024",
      recipient: "Pending",
      expiryDate: "15 Nov 2024",
      location: "Jakarta Selatan",
      image: "/fresh-fruits.png",
    },
    {
      id: 4,
      foodName: "Roti Tawar",
      quantity: "50 biji",
      status: "pending",
      date: "12 Nov 2024",
      recipient: "Menunggu verifikasi",
      expiryDate: "14 Nov 2024",
      location: "Jakarta Barat",
      image: "/placeholder.svg?height=200&width=200",
    },
  ]

  const getStatusInfo = (status: string) => {
    const statusMap: Record<string, { color: string; label: string; badge: string }> = {
      pending: { color: "bg-gray-100 text-gray-800", label: "Menunggu Verifikasi", badge: "Pending" },
      verified: { color: "bg-amber-100 text-amber-800", label: "Terverifikasi", badge: "Verified" },
      dikirim: { color: "bg-blue-100 text-blue-800", label: "Sedang Dikirim", badge: "Dikirim" },
      diterima: { color: "bg-green-100 text-green-800", label: "Diterima", badge: "Diterima" },
    }
    return statusMap[status] || statusMap.pending
  }

  const filteredDonations = donations.filter((d) => {
    const matchesSearch =
      d.foodName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.recipient.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter = filter === "all" || d.status === filter
    return matchesSearch && matchesFilter
  })

  return (
    <>
      <Navbar userRole="donor" userName="John Doe" />
      <div className="min-h-screen bg-secondary">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <Link href="/donor/dashboard" className="inline-flex items-center gap-2 text-primary hover:underline mb-4">
              <ArrowLeft className="w-4 h-4" />
              Kembali
            </Link>
            <h1 className="text-3xl font-bold text-foreground">Riwayat Donasi</h1>
            <p className="text-muted-foreground">Kelola dan pantau semua donasi Anda</p>
          </div>

          {/* Success Alert */}
          {isSuccess && (
            <Alert className="mb-6 bg-green-50 border-green-200">
              <AlertCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                Donasi berhasil ditambahkan! Menunggu verifikasi admin.
              </AlertDescription>
            </Alert>
          )}

          {/* Search and Filter */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Cari makanan atau penerima..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="h-10 px-3 rounded-md border border-input bg-background text-foreground"
                >
                  <option value="all">Semua Status</option>
                  <option value="pending">Pending</option>
                  <option value="verified">Terverifikasi</option>
                  <option value="dikirim">Sedang Dikirim</option>
                  <option value="diterima">Diterima</option>
                </select>
              </div>
            </CardContent>
          </Card>

          {/* Donations List */}
          <div className="space-y-4">
            {filteredDonations.length === 0 ? (
              <Card>
                <CardContent className="pt-12 text-center pb-12">
                  <p className="text-muted-foreground">Tidak ada donasi ditemukan</p>
                </CardContent>
              </Card>
            ) : (
              filteredDonations.map((donation) => {
                const statusInfo = getStatusInfo(donation.status)
                return (
                  <Card key={donation.id} className="hover:shadow-md transition">
                    <CardContent className="pt-6">
                      <div className="flex flex-col md:flex-row gap-4">
                        {/* Image */}
                        <div className="w-full md:w-32 h-32 bg-muted rounded-lg flex-shrink-0 overflow-hidden">
                          <img
                            src={donation.image || "/placeholder.svg"}
                            alt={donation.foodName}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* Content */}
                        <div className="flex-1">
                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-3">
                            <div>
                              <h3 className="text-lg font-semibold text-foreground">{donation.foodName}</h3>
                              <p className="text-sm text-muted-foreground">
                                {donation.quantity} • {donation.date}
                              </p>
                            </div>
                            <span
                              className={`text-xs px-3 py-1 rounded-full font-medium ${statusInfo.color} whitespace-nowrap`}
                            >
                              {statusInfo.badge}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm mb-4">
                            <div>
                              <p className="text-muted-foreground">Penerima</p>
                              <p className="font-medium">{donation.recipient}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Lokasi</p>
                              <p className="font-medium">{donation.location}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Tanggal Kedaluwarsa</p>
                              <p className="font-medium">{donation.expiryDate}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Status</p>
                              <p className="font-medium">{statusInfo.label}</p>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex flex-wrap gap-2">
                            <Link href={`/donor/lacakan/${donation.id}`}>
                              <Button size="sm" variant="outline" className="gap-2 bg-transparent">
                                <Eye className="w-4 h-4" />
                                Lihat Detail
                              </Button>
                            </Link>

                            {donation.status === "pending" && (
                              <>
                                <Link href={`/donor/edit/${donation.id}`}>
                                  <Button size="sm" variant="outline" className="gap-2 bg-transparent">
                                    <Edit2 className="w-4 h-4" />
                                    Edit
                                  </Button>
                                </Link>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="gap-2 text-red-600 hover:text-red-700 bg-transparent"
                                >
                                  <Trash2 className="w-4 h-4" />
                                  Hapus
                                </Button>
                              </>
                            )}

                            {donation.status === "diterima" && (
                              <Link href={`/donor/feedback/${donation.id}`}>
                                <Button size="sm" variant="outline">
                                  Berikan Umpan Balik
                                </Button>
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
          </div>
        </div>
      </div>
    </>
  )
}
