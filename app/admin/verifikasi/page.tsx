"use client"

import { useState } from "react"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CheckCircle2, X, Search } from "lucide-react"

export default function VerificationPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTab, setSelectedTab] = useState("pending")

  const donations = [
    {
      id: 1,
      foodName: "Nasi Goreng",
      donor: "Restoran Mak Cik",
      quantity: "20 porsi",
      category: "Makanan Masak",
      expiryDate: "2024-11-15",
      location: "Jakarta Pusat",
      submittedDate: "2024-11-14 10:30",
      image: "/food-donation.jpg",
      status: "pending",
      notes: "Makanan segar, hygienis",
    },
    {
      id: 2,
      foodName: "Soto Ayam",
      donor: "Dapur Bersama",
      quantity: "30 porsi",
      category: "Makanan Masak",
      expiryDate: "2024-11-15",
      location: "Jakarta Timur",
      submittedDate: "2024-11-14 09:15",
      image: "/bowl-of-comforting-soup.png",
      status: "pending",
      notes: "Dalam wadah tertutup rapi",
    },
    {
      id: 3,
      foodName: "Buah Segar",
      donor: "Toko Buah Segar",
      quantity: "15 kg",
      category: "Makanan Mentah",
      expiryDate: "2024-11-17",
      location: "Jakarta Pusat",
      submittedDate: "2024-11-14 08:00",
      image: "/fresh-fruits.png",
      status: "verified",
      verifiedDate: "2024-11-14 10:45",
      notes: "Buah organik pilihan",
    },
  ]

  const filteredDonations = donations.filter((d) => {
    const matchesSearch =
      d.foodName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.donor.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesTab = selectedTab === "all" || d.status === selectedTab
    return matchesSearch && matchesTab
  })

  return (
    <>
      <Navbar userRole="admin" userName="Admin Panel" />
      <div className="min-h-screen bg-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Verifikasi Donasi</h1>
            <p className="text-muted-foreground">Kelola dan verifikasi semua donasi makanan yang masuk</p>
          </div>

          {/* Search */}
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

          {/* Tabs */}
          <Tabs value={selectedTab} onValueChange={setSelectedTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="all">Semua</TabsTrigger>
              <TabsTrigger value="pending">Menunggu Verifikasi</TabsTrigger>
              <TabsTrigger value="verified">Sudah Diverifikasi</TabsTrigger>
            </TabsList>

            <TabsContent value={selectedTab} className="space-y-4">
              {filteredDonations.length === 0 ? (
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
                        {/* Image */}
                        <div className="w-full md:w-40 h-40 bg-muted rounded-lg flex-shrink-0 overflow-hidden">
                          <img
                            src={donation.image || "/placeholder.svg"}
                            alt={donation.foodName}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* Content */}
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h3 className="text-lg font-semibold text-foreground">{donation.foodName}</h3>
                              <p className="text-sm text-muted-foreground">{donation.donor}</p>
                            </div>
                            <span
                              className={`text-xs px-2 py-1 rounded-full font-medium ${
                                donation.status === "verified"
                                  ? "bg-green-100 text-green-800"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {donation.status === "verified" ? "Terverifikasi" : "Pending"}
                            </span>
                          </div>

                          {/* Details Grid */}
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

                          {/* Notes */}
                          <div className="mb-4 p-3 bg-secondary rounded-lg">
                            <p className="text-xs text-muted-foreground">Catatan Donatur:</p>
                            <p className="text-sm text-foreground">{donation.notes}</p>
                          </div>

                          {/* Timeline */}
                          <div className="text-xs text-muted-foreground mb-4">
                            <p>Diajukan: {donation.submittedDate}</p>
                            {donation.status === "verified" && <p>Diverifikasi: {(donation as any).verifiedDate}</p>}
                          </div>

                          {/* Actions */}
                          {donation.status === "pending" && (
                            <div className="flex gap-2">
                              <Button size="sm" className="gap-2">
                                <CheckCircle2 className="w-4 h-4" />
                                Verifikasi
                              </Button>
                              <Button size="sm" variant="outline" className="gap-2 text-red-600 bg-transparent">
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
