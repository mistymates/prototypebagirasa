"use client"

import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from "next/link"
import { Heart, MapPin, Calendar, Users, TrendingUp, ArrowRight } from "lucide-react"

export default function RecipientDashboard() {
  const stats = [
    { label: "Donasi Diterima", value: "18", icon: Heart, color: "text-red-600" },
    { label: "Permohonan Aktif", value: "3", icon: Users, color: "text-blue-600" },
    { label: "Tersimpan", value: "5", icon: TrendingUp, color: "text-green-600" },
  ]

  const availableDonations = [
    {
      id: 1,
      foodName: "Nasi Kuning",
      quantity: "10 porsi",
      distance: "2.3 km",
      location: "Kelurahan ABC",
      expiry: "3 jam",
      donor: "Restoran Mak Cik",
      image: "/food-donation.jpg",
    },
    {
      id: 2,
      foodName: "Sup Ayam",
      quantity: "20 porsi",
      distance: "5.1 km",
      location: "Kelurahan XYZ",
      expiry: "6 jam",
      donor: "Dapur Bersama",
      image: "/bowl-of-comforting-soup.png",
    },
    {
      id: 3,
      foodName: "Buah-Buahan Segar",
      quantity: "15 kg",
      distance: "1.8 km",
      location: "Kelurahan ABC",
      expiry: "2 jam",
      donor: "Toko Buah Segar",
      image: "/fresh-fruits.png",
    },
  ]

  return (
    <>
      <Navbar userRole="recipient" userName="Budi Santoso" />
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
              <TabsTrigger value="history">Riwayat Donasi</TabsTrigger>
            </TabsList>

            {/* Available Donations */}
            <TabsContent value="available">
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
                              {donation.expiry}
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-3 text-sm mb-3">
                            <div className="flex items-center gap-1">
                              <Heart className="w-4 h-4 text-muted-foreground" />
                              <span className="text-muted-foreground">{donation.quantity}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <MapPin className="w-4 h-4 text-muted-foreground" />
                              <span className="text-muted-foreground">{donation.distance}</span>
                            </div>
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
            </TabsContent>

            {/* History */}
            <TabsContent value="history">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-12">
                    <Heart className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-muted-foreground">Belum ada riwayat donasi yang diterima</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  )
}
