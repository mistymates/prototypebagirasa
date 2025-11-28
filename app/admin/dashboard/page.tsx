"use client"

import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from "next/link"
import { Users, AlertCircle, CheckCircle2, Clock } from "lucide-react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts"

export default function AdminDashboard() {
  const stats = [
    { label: "Total Pengguna", value: "1,234", icon: Users, color: "text-blue-600" },
    { label: "Donasi Pending", value: "12", icon: Clock, color: "text-amber-600" },
    { label: "Donasi Verifikasi", value: "156", icon: CheckCircle2, color: "text-green-600" },
    { label: "Alert", value: "3", icon: AlertCircle, color: "text-red-600" },
  ]

  const chartData = [
    { name: "Jan", donations: 45, users: 120 },
    { name: "Feb", donations: 52, users: 145 },
    { name: "Mar", donations: 48, users: 165 },
    { name: "Apr", donations: 61, users: 200 },
    { name: "May", donations: 55, users: 220 },
    { name: "Jun", donations: 67, users: 250 },
  ]

  const pendingVerifications = [
    { id: 1, donor: "Restoran ABC", food: "Nasi Goreng", qty: "20 porsi", time: "1 jam lalu" },
    { id: 2, donor: "Katering XYZ", food: "Soto Ayam", qty: "30 porsi", time: "2 jam lalu" },
    { id: 3, donor: "Toko Roti 123", food: "Roti Tawar", qty: "50 biji", time: "3 jam lalu" },
  ]

  return (
    <>
      <Navbar userRole="admin" userName="Admin Panel" />
      <div className="min-h-screen bg-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
            <p className="text-muted-foreground">Kelola platform BagiRasa secara keseluruhan</p>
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

          {/* Charts Section */}
          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CardTitle>Donasi Bulanan</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="donations" stroke="#10b981" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Pertumbuhan Pengguna</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="users" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Management Tabs */}
          <Tabs defaultValue="pending" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="users">Pengguna</TabsTrigger>
              <TabsTrigger value="distribution">Distribusi</TabsTrigger>
              <TabsTrigger value="reports">Laporan</TabsTrigger>
            </TabsList>

            {/* Pending Verifications */}
            <TabsContent value="pending">
              <Card>
                <CardHeader>
                  <CardTitle>Donasi Menunggu Verifikasi</CardTitle>
                  <CardDescription>{pendingVerifications.length} donasi menunggu untuk diverifikasi</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {pendingVerifications.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-secondary transition"
                      >
                        <div className="flex-1">
                          <h4 className="font-semibold text-foreground">{item.donor}</h4>
                          <p className="text-sm text-muted-foreground">
                            {item.food} • {item.qty}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">{item.time}</p>
                        </div>
                        <Link href={`/admin/verifikasi/${item.id}`}>
                          <Button size="sm">Verifikasi</Button>
                        </Link>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* User Management */}
            <TabsContent value="users">
              <Card>
                <CardHeader>
                  <CardTitle>Manajemen Pengguna</CardTitle>
                </CardHeader>
                <CardContent>
                  <Link href="/admin/pengguna">
                    <Button className="w-full">Buka Manajemen Pengguna</Button>
                  </Link>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Distribution */}
            <TabsContent value="distribution">
              <Card>
                <CardHeader>
                  <CardTitle>Manajemen Distribusi</CardTitle>
                </CardHeader>
                <CardContent>
                  <Link href="/admin/distribusi">
                    <Button className="w-full">Kelola Distribusi</Button>
                  </Link>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Reports */}
            <TabsContent value="reports">
              <Card>
                <CardHeader>
                  <CardTitle>Laporan & Statistik</CardTitle>
                </CardHeader>
                <CardContent>
                  <Link href="/admin/laporan">
                    <Button className="w-full">Lihat Laporan Lengkap</Button>
                  </Link>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  )
}
