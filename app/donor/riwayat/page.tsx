"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Search, Trash2, Edit2, Eye, AlertCircle } from "lucide-react"
import { portionLabel } from "@/lib/donations/types"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"
import { useDonations } from "@/lib/hooks/use-donations"
import { formatDisplayDate } from "@/lib/donations/store"

export default function DonationHistoryPage() {
  const searchParams = useSearchParams()
  const isSuccess = searchParams.get("success") === "true"
  const [searchQuery, setSearchQuery] = useState("")
  const [filter, setFilter] = useState("all")
  const { donations, ready, deleteDonation, error } = useDonations("donor")

  const getStatusInfo = (status: string) => {
    const statusMap: Record<string, { color: string; label: string; badge: string }> = {
      pending: { color: "bg-gray-100 text-gray-800", label: "Menunggu Verifikasi", badge: "Pending" },
      verified: { color: "bg-amber-100 text-amber-800", label: "Terverifikasi", badge: "Verified" },
      rejected: { color: "bg-red-100 text-red-800", label: "Ditolak Admin", badge: "Ditolak" },
      dikirim: { color: "bg-blue-100 text-blue-800", label: "Sedang Dikirim", badge: "Dikirim" },
      diterima: { color: "bg-green-100 text-green-800", label: "Diterima", badge: "Diterima" },
    }
    return statusMap[status] || statusMap.pending
  }

  const filteredDonations = donations.filter((d) => {
    const recipient = d.recipient ?? "—"
    const matchesSearch =
      d.foodName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      recipient.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter = filter === "all" || d.status === filter
    return matchesSearch && matchesFilter
  })

  return (
    <>
      <Navbar userRole="donor" />
      <div className="min-h-screen app-canvas">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <Link href="/donor/dashboard" className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card px-3.5 py-1.5 text-sm font-medium text-daun shadow-sm transition hover:border-sage mb-5">
              <ArrowLeft className="w-4 h-4" />
              Kembali
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-daun">Riwayat Donasi</h1>
            <p className="text-muted-foreground">Kelola dan pantau semua donasi Anda</p>
            {error && <p className="text-sm text-amber-600 mt-2">{error}</p>}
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
                  <option value="rejected">Ditolak</option>
                  <option value="dikirim">Sedang Dikirim</option>
                  <option value="diterima">Diterima</option>
                </select>
              </div>
            </CardContent>
          </Card>

          {/* Donations List */}
          <div className="space-y-4">
            {!ready ? (
              <Card>
                <CardContent className="pt-12 text-center pb-12">
                  <p className="text-muted-foreground">Memuat riwayat donasi...</p>
                </CardContent>
              </Card>
            ) : filteredDonations.length === 0 ? (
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
                                {portionLabel(donation)} • {donation.submittedDate}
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
                              <p className="font-medium">{donation.recipient ?? "—"}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Lokasi</p>
                              <p className="font-medium">{donation.location}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Tanggal Kedaluwarsa</p>
                              <p className="font-medium">{formatDisplayDate(donation.expiryDate)}</p>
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
                                  onClick={() => {
                                    if (confirm("Hapus donasi ini?")) deleteDonation(donation.id)
                                  }}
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
