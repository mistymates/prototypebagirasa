"use client"

import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import { Download, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function ReportsPage() {
  const donationTrendData = [
    { month: "Sep", donations: 45, recipients: 120 },
    { month: "Oct", donations: 52, recipients: 145 },
    { month: "Nov", donations: 48, recipients: 165 },
    { month: "Dec", donations: 61, recipients: 200 },
  ]

  const categoryData = [
    { name: "Masakan", value: 45, color: "#10b981" },
    { name: "Mentah", value: 20, color: "#3b82f6" },
    { name: "Kemasan", value: 18, color: "#f59e0b" },
    { name: "Beku", value: 17, color: "#ef4444" },
  ]

  const stats = [
    { label: "Total Donasi", value: "206", change: "+15% dari bulan lalu" },
    { label: "Total Penerima", value: "630", change: "+22% dari bulan lalu" },
    { label: "Makanan Terselamatkan", value: "3.2 Ton", change: "+28% dari bulan lalu" },
    { label: "Rata-rata Rating", value: "4.7/5", change: "+0.2 dari bulan lalu" },
  ]

  return (
    <>
      <Navbar userRole="admin" userName="Admin Panel" />
      <div className="min-h-screen bg-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Laporan & Statistik</h1>
              <p className="text-muted-foreground">Analisis menyeluruh performa platform BagiRasa</p>
            </div>
            <Button className="gap-2">
              <Download className="w-4 h-4" />
              Export Laporan
            </Button>
          </div>

          {/* Date Filter */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <select className="px-3 py-2 border border-input rounded-md bg-background text-foreground text-sm">
                  <option>Bulan Ini</option>
                  <option>3 Bulan Terakhir</option>
                  <option>6 Bulan Terakhir</option>
                  <option>Tahun Ini</option>
                </select>
              </div>
            </CardContent>
          </Card>

          {/* Key Stats */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {stats.map((stat, idx) => (
              <Card key={idx}>
                <CardContent className="pt-6">
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-2xl font-bold text-foreground mt-1">{stat.value}</p>
                  <p className="text-xs text-primary mt-2">{stat.change}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Charts */}
          <Tabs defaultValue="trends" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="trends">Tren</TabsTrigger>
              <TabsTrigger value="category">Kategori</TabsTrigger>
              <TabsTrigger value="detailed">Detail</TabsTrigger>
            </TabsList>

            {/* Trends Tab */}
            <TabsContent value="trends">
              <div className="grid lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Tren Donasi Bulanan</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={donationTrendData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="donations" stroke="#10b981" />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Pertumbuhan Penerima</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={donationTrendData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="recipients" fill="#10b981" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Category Tab */}
            <TabsContent value="category">
              <Card>
                <CardHeader>
                  <CardTitle>Distribusi Donasi Berdasarkan Kategori</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ${value}`}
                        outerRadius={120}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Detailed Tab */}
            <TabsContent value="detailed" className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Top Donatur</CardTitle>
                    <CardDescription>Donatur dengan kontribusi terbanyak</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {[
                        { name: "Restoran Mak Cik", donations: 24, amount: "320 porsi" },
                        { name: "Dapur Bersama", donations: 18, amount: "280 porsi" },
                        { name: "Bakery Roti Asli", donations: 12, amount: "150 kg" },
                        { name: "Toko Buah Segar", donations: 8, amount: "120 kg" },
                      ].map((donor, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2 border-b">
                          <div>
                            <p className="font-medium text-foreground">{donor.name}</p>
                            <p className="text-xs text-muted-foreground">{donor.donations} donasi</p>
                          </div>
                          <p className="font-semibold text-primary">{donor.amount}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Kota Dengan Donasi Terbanyak</CardTitle>
                    <CardDescription>Distribusi geografis donasi</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {[
                        { city: "Jakarta Pusat", donations: 45, percentage: 35 },
                        { city: "Jakarta Timur", donations: 32, percentage: 25 },
                        { city: "Jakarta Selatan", donations: 28, percentage: 22 },
                        { city: "Jakarta Barat", donations: 24, percentage: 18 },
                      ].map((location, idx) => (
                        <div key={idx}>
                          <div className="flex items-center justify-between mb-1">
                            <p className="font-medium text-foreground text-sm">{location.city}</p>
                            <p className="text-xs font-semibold text-primary">{location.percentage}%</p>
                          </div>
                          <div className="w-full bg-secondary rounded-full h-2">
                            <div className="bg-primary h-2 rounded-full" style={{ width: `${location.percentage}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  )
}
