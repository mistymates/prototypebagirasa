"use client"

import { useState } from "react"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Truck, MapPin, Clock, CheckCircle2, Search } from "lucide-react"

export default function DistributionPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTab, setSelectedTab] = useState("all")

  const distributions = [
    {
      id: 1,
      donor: "Restoran Mak Cik",
      recipient: "Shelter ABC",
      foodName: "Nasi Goreng",
      quantity: "20 porsi",
      driver: "Budi Santoso",
      driverPhone: "+62 812-1234-5678",
      status: "in-transit",
      pickupTime: "2024-11-15 14:00",
      deliveryTime: "Est. 16:00",
      distance: "5.2 km",
    },
    {
      id: 2,
      donor: "Dapur Bersama",
      recipient: "Panti Asuhan XYZ",
      foodName: "Soto Ayam",
      quantity: "30 porsi",
      driver: "Ahmad Hasibuan",
      driverPhone: "+62 812-9876-5432",
      status: "pending",
      pickupTime: "Belum dijadwalkan",
      deliveryTime: "-",
      distance: "-",
    },
    {
      id: 3,
      donor: "Toko Buah Segar",
      recipient: "Komunitas Tepian",
      foodName: "Buah Segar",
      quantity: "15 kg",
      driver: "Rudi Hermawan",
      driverPhone: "+62 812-5555-6666",
      status: "delivered",
      pickupTime: "2024-11-15 10:30",
      deliveryTime: "2024-11-15 12:45",
      distance: "3.5 km",
    },
  ]

  const filteredDistributions = distributions.filter((d) => {
    const matchesSearch =
      d.foodName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.donor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.recipient.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesTab = selectedTab === "all" || d.status === selectedTab
    return matchesSearch && matchesTab
  })

  const getStatusInfo = (status: string) => {
    switch (status) {
      case "pending":
        return { label: "Pending", color: "bg-amber-100 text-amber-800" }
      case "in-transit":
        return { label: "Sedang Dikirim", color: "bg-blue-100 text-blue-800" }
      case "delivered":
        return { label: "Diterima", color: "bg-green-100 text-green-800" }
      default:
        return { label: status, color: "bg-gray-100 text-gray-800" }
    }
  }

  return (
    <>
      <Navbar userRole="admin" userName="Admin Panel" />
      <div className="min-h-screen bg-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Manajemen Distribusi</h1>
            <p className="text-muted-foreground">Kelola pengiriman dan penugasan driver</p>
          </div>

          {/* Search */}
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

          {/* Stats */}
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-muted-foreground">Total Distribusi</p>
                  <p className="text-2xl font-bold text-foreground mt-1">{distributions.length}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-muted-foreground">Pending</p>
                  <p className="text-2xl font-bold text-amber-600 mt-1">
                    {distributions.filter((d) => d.status === "pending").length}
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-muted-foreground">Sedang Dikirim</p>
                  <p className="text-2xl font-bold text-blue-600 mt-1">
                    {distributions.filter((d) => d.status === "in-transit").length}
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-muted-foreground">Diterima</p>
                  <p className="text-2xl font-bold text-green-600 mt-1">
                    {distributions.filter((d) => d.status === "delivered").length}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <Tabs value={selectedTab} onValueChange={setSelectedTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">Semua</TabsTrigger>
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="in-transit">Sedang Dikirim</TabsTrigger>
              <TabsTrigger value="delivered">Diterima</TabsTrigger>
            </TabsList>

            <TabsContent value={selectedTab} className="space-y-4">
              {filteredDistributions.length === 0 ? (
                <Card>
                  <CardContent className="pt-12 text-center pb-12">
                    <p className="text-muted-foreground">Tidak ada distribusi ditemukan</p>
                  </CardContent>
                </Card>
              ) : (
                filteredDistributions.map((dist) => {
                  const statusInfo = getStatusInfo(dist.status)
                  return (
                    <Card key={dist.id} className="hover:shadow-md transition">
                      <CardContent className="pt-6">
                        <div className="grid md:grid-cols-2 gap-6">
                          {/* Left Column */}
                          <div>
                            <div className="mb-4">
                              <h3 className="font-semibold text-lg text-foreground mb-2">{dist.foodName}</h3>
                              <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusInfo.color}`}>
                                {statusInfo.label}
                              </span>
                            </div>

                            <div className="space-y-2 text-sm">
                              <div>
                                <p className="text-muted-foreground">Dari</p>
                                <p className="font-medium">{dist.donor}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Ke</p>
                                <p className="font-medium">{dist.recipient}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Jumlah</p>
                                <p className="font-medium">{dist.quantity}</p>
                              </div>
                            </div>
                          </div>

                          {/* Right Column */}
                          <div>
                            <div className="bg-secondary p-4 rounded-lg mb-4">
                              <div className="flex items-center gap-2 mb-3">
                                <Truck className="w-5 h-5 text-primary" />
                                <h4 className="font-semibold text-foreground">Driver</h4>
                              </div>
                              <p className="font-medium text-foreground">{dist.driver}</p>
                              <p className="text-xs text-muted-foreground">{dist.driverPhone}</p>
                            </div>

                            <div className="space-y-2 text-sm">
                              <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4 text-muted-foreground" />
                                <div>
                                  <p className="text-muted-foreground">Pickup</p>
                                  <p className="font-medium">{dist.pickupTime}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
                                <div>
                                  <p className="text-muted-foreground">Pengiriman</p>
                                  <p className="font-medium">{dist.deliveryTime}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <MapPin className="w-4 h-4 text-muted-foreground" />
                                <div>
                                  <p className="text-muted-foreground">Jarak</p>
                                  <p className="font-medium">{dist.distance}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="border-t pt-4 mt-4">
                          {dist.status === "pending" && <Button className="w-full">Tetapkan Driver & Jadwalkan</Button>}
                          {dist.status === "in-transit" && (
                            <Button className="w-full bg-transparent" variant="outline">
                              Lihat Lokasi Real-time
                            </Button>
                          )}
                          {dist.status === "delivered" && (
                            <Button className="w-full bg-transparent" variant="outline" disabled>
                              Selesai
                            </Button>
                          )}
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
