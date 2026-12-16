"use client"

import { useState } from "react"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CheckCircle2, X, Search } from "lucide-react"
import { useDonations } from "@/lib/hooks/use-donations"
import type { Donation } from "@/lib/donations/types"

export default function VerificationPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTab, setSelectedTab] = useState("pending")
  const { donations, ready, updateDonationStatus, error, useApi } = useDonations("admin")

  const filteredDonations = donations.filter((d) => {
    const matchesSearch =
      d.foodName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.donor.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesTab = selectedTab === "all" || d.status === selectedTab
    return matchesSearch && matchesTab
  })

  const handleVerify = async (id: string) => {
    await updateDonationStatus(id, "verified")
  }

  const handleReject = async (id: string) => {
    const reason = window.prompt("Alasan penolakan (opsional):") ?? undefined
    await updateDonationStatus(id, "rejected", {
      rejectionReason: reason || "Tidak memenuhi kriteria kelayakan konsumsi",
    })
  }

  return (
    <>
      <Navbar userRole="admin" />
      <div className="min-h-screen app-canvas">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-daun">Verifikasi Donasi</h1>
            <p className="text-muted-foreground">
              Periksa kelayakan makanan. Hanya donasi terverifikasi yang masuk ke sistem distribusi.
            </p>
            {error && (
              <p className="text-sm text-amber-600 mt-2">
                {error} {useApi ? "" : "(mode lokal)"}
              </p>
            )}
          </div>

          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Cari makanan atau donatur..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardContent>
          </Card>

          <Tabs value={selectedTab} onValueChange={setSelectedTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">Semua</TabsTrigger>
              <TabsTrigger value="pending">Menunggu</TabsTrigger>
              <TabsTrigger value="verified">Terverifikasi</TabsTrigger>
              <TabsTrigger value="rejected">Ditolak</TabsTrigger>
            </TabsList>

            <TabsContent value={selectedTab} className="space-y-4">
              {!ready ? (
                <Card>
                  <CardContent className="pt-12 text-center pb-12">
                    <p className="text-muted-foreground">Memuat data...</p>
                  </CardContent>
                </Card>
              ) : filteredDonations.length === 0 ? (
                <Card>
                  <CardContent className="pt-12 text-center pb-12">
                    <p className="text-muted-foreground">Tidak ada donasi ditemukan</p>
                  </CardContent>
                </Card>
              ) : (
                filteredDonations.map((donation) => (
                  <Card key={donation.id} className="hover:shadow-md transition">
                    <CardContent className="pt-6">
                      <div className="flex flex-col md:flex-row gap-4">
                        <div className="w-full md:w-40 h-40 bg-muted rounded-lg flex-shrink-0 overflow-hidden">
                          <img
                            src={donation.image || "/placeholder.svg"}
                            alt={donation.foodName}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h3 className="text-lg font-semibold text-foreground">{donation.foodName}</h3>
                              <p className="text-sm text-muted-foreground">{donation.donor}</p>
                            </div>
                            <StatusBadge status={donation.status} />
                          </div>

                          <div className="grid md:grid-cols-4 gap-3 text-sm mb-4">
                            <div>
                              <p className="text-muted-foreground">Jumlah</p>
                              <p className="font-medium">{donation.quantity}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Kategori</p>
                              <p className="font-medium">{donation.category}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Kedaluwarsa</p>
                              <p className="font-medium">{donation.expiryDate}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Lokasi</p>
                              <p className="font-medium">{donation.location}</p>
                            </div>
                          </div>

                          {donation.notes && (
                            <div className="mb-4 p-3 bg-secondary rounded-lg">
                              <p className="text-xs text-muted-foreground">Catatan Donatur:</p>
                              <p className="text-sm text-foreground">{donation.notes}</p>
                            </div>
                          )}

                          <div className="text-xs text-muted-foreground mb-4">
                            <p>Diajukan: {donation.submittedDate}</p>
                            {donation.verifiedDate && <p>Diverifikasi: {donation.verifiedDate}</p>}
                            {donation.rejectedDate && <p>Ditolak: {donation.rejectedDate}</p>}
                            {donation.rejectionReason && (
                              <p className="text-red-600 mt-1">Alasan: {donation.rejectionReason}</p>
                            )}
                          </div>

                          {donation.status === "pending" && (
                            <div className="flex gap-2">
                              <Button size="sm" className="gap-2" onClick={() => handleVerify(donation.id)}>
                                <CheckCircle2 className="w-4 h-4" />
                                Verifikasi (Layak)
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="gap-2 text-red-600 bg-transparent"
                                onClick={() => handleReject(donation.id)}
                              >
                                <X className="w-4 h-4" />
                                Tolak
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  )
}

function StatusBadge({ status }: { status: Donation["status"] }) {
  const map = {
    pending: { label: "Menunggu", className: "bg-amber-100 text-amber-800" },
    verified: { label: "Terverifikasi", className: "bg-green-100 text-green-800" },
    rejected: { label: "Ditolak", className: "bg-red-100 text-red-800" },
    dikirim: { label: "Dikirim", className: "bg-blue-100 text-blue-800" },
    diterima: { label: "Diterima", className: "bg-green-100 text-green-800" },
  }
  const info = map[status] ?? map.pending
  return <span className={`text-xs px-2 py-1 rounded-full font-medium ${info.className}`}>{info.label}</span>
}
