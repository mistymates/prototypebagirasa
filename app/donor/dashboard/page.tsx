"use client"

import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from "next/link"
import { Plus, TrendingUp, Users, CheckCircle2, AlertCircle, ArrowRight } from "lucide-react"

export default function DonorDashboard() {
  const stats = [
    { label: "Total Donasi", value: "24", icon: TrendingUp, color: "text-primary" },
    { label: "Terverifikasi", value: "22", icon: CheckCircle2, color: "text-green-600" },
    { label: "Penerima Terbantu", value: "156", icon: Users, color: "text-blue-600" },
    { label: "Pending", value: "2", icon: AlertCircle, color: "text-amber-600" },
  ]

  const recentDonations = [
    {
      id: 1,
      foodName: "Nasi Goreng",
      quantity: "5 porsi",
      status: "diterima",
      date: "2 jam yang lalu",
      recipient: "Shelter ABC",
    },
    {
      id: 2,
      foodName: "Roti Tawar",
      quantity: "2 kantong",
      status: "dikirim",
      date: "5 jam yang lalu",
      recipient: "Panti Asuhan XYZ",
    },
    {
      id: 3,
      foodName: "Sayur Hijau",
      quantity: "10 kg",
      status: "verified",
      date: "1 hari yang lalu",
      recipient: "Pengguna Individu",
    },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "diterima":
        return "bg-green-100 text-green-800"
      case "dikirim":
        return "bg-blue-100 text-blue-800"
      case "verified":
        return "bg-amber-100 text-amber-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <>
      <Navbar userRole="donor" userName="John Doe" />
      <div className="min-h-screen bg-secondary">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Dashboard Donatur</h1>
              <p className="text-muted-foreground">Pantau aktivitas donasi Anda</p>
            </div>
            <Link href="/donor/donasi-baru">
              <Button className="mt-4 sm:mt-0">
                <Plus className="w-4 h-4 mr-2" />
                Donasi Baru
              </Button>
            </Link>
          </div>

          {/* Stats Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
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
          <Tabs defaultValue="recent" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="recent">Donasi Terbaru</TabsTrigger>
              <TabsTrigger value="active">Sedang Berlangsung</TabsTrigger>
              <TabsTrigger value="completed">Selesai</TabsTrigger>
            </TabsList>

            {/* Recent Donations */}
            <TabsContent value="recent">
              <Card>
                <CardHeader>
                  <CardTitle>Donasi Terbaru</CardTitle>
                  <CardDescription>Riwayat donasi Anda yang paling baru</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentDonations.map((donation) => (
                      <div
                        key={donation.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-secondary transition"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h4 className="font-semibold text-foreground">{donation.foodName}</h4>
                            <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(donation.status)}`}>
                              {donation.status.charAt(0).toUpperCase() + donation.status.slice(1)}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {donation.quantity} • {donation.recipient}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">{donation.date}</p>
                        </div>
                        <Link href={`/donor/lacakan/${donation.id}`}>
                          <Button variant="ghost" size="sm">
                            <ArrowRight className="w-4 h-4" />
                          </Button>
                        </Link>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Active Donations */}
            <TabsContent value="active">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">Tidak ada donasi yang sedang berlangsung</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Completed Donations */}
            <TabsContent value="completed">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">Tidak ada donasi yang selesai</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Quick Links */}
          <div className="grid md:grid-cols-3 gap-4 mt-8">
            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold text-foreground mb-2">Panduan Donasi</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Pelajari cara melakukan donasi makanan yang aman dan efektif
                </p>
                <Button variant="outline" size="sm" className="w-full bg-transparent">
                  Baca Panduan
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold text-foreground mb-2">Syarat & Ketentuan</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Ketahui syarat dan ketentuan donasi makanan di BagiRasa
                </p>
                <Button variant="outline" size="sm" className="w-full bg-transparent">
                  Pelajari Lebih Lanjut
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold text-foreground mb-2">Hubungi Support</h3>
                <p className="text-sm text-muted-foreground mb-4">Butuh bantuan? Tim support kami siap membantu Anda</p>
                <Button variant="outline" size="sm" className="w-full bg-transparent">
                  Chat Sekarang
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  )
}
