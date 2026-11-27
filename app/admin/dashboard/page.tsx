"use client"

import { useCallback, useEffect, useState } from "react"
import { Navbar } from "@/components/navbar"
import { useDonations } from "@/lib/hooks/use-donations"
import { useAuth } from "@/lib/hooks/use-auth"
import { adminApi } from "@/lib/api/admin"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from "next/link"
import { Users, AlertCircle, CheckCircle2, Clock, MapPin, Loader2 } from "lucide-react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts"

export default function AdminDashboard() {
  const { userName } = useAuth()
  const { pending, verified, rejected, ready, error, donations } = useDonations("admin")
  const [summary, setSummary] = useState({
    totalUsers: 0,
    totalDonations: 0,
    donationsPending: 0,
    donationsVerified: 0,
    donationsRejected: 0,
  })
  const [chartData, setChartData] = useState<{ name: string; donations: number; verified?: number }[]>([])
  const [geocoding, setGeocoding] = useState(false)
  const [geocodeResult, setGeocodeResult] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const fetchSummary = useCallback(() => {
    adminApi
      .getDashboard()
      .then((res) => {
        setSummary(res.data.data.summary as typeof summary)
        const charts = res.data.data.chartData as { name: string; donations: number; verified?: number }[]
        if (charts?.length) setChartData(charts)
        setLastUpdated(new Date())
      })
      .catch(() => {
        /* tetap pakai data donasi dari hook */
      })
  }, [])

  // Re-fetch summary setiap kali daftar donasi berubah (dipicu Supabase Realtime atau polling)
  useEffect(() => {
    fetchSummary()
  }, [fetchSummary, donations.length])

  const stats = [
    { label: "Total Pengguna", value: String(summary.totalUsers), icon: Users, color: "text-blue-600" },
    { label: "Donasi Pending", value: String(pending.length), icon: Clock, color: "text-amber-600" },
    { label: "Donasi Terverifikasi", value: String(verified.length), icon: CheckCircle2, color: "text-green-600" },
    { label: "Donasi Ditolak", value: String(rejected.length), icon: AlertCircle, color: "text-red-600" },
  ]

  const pendingVerifications = pending.map((d) => ({
    id: d.id,
    donor: d.donor,
    food: d.foodName,
    qty: d.quantity,
    time: d.submittedDate,
  }))

  const userChartData = chartData.map((c) => ({
    name: c.name,
    users: c.verified ?? 0,
    donations: c.donations,
  }))

  return (
    <>
      <Navbar userRole="admin" />
      <div className="min-h-screen bg-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-start justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
              <p className="text-muted-foreground">
                Halo, {userName}! Kelola platform BagiRasa
              </p>
              {lastUpdated && (
                <p className="text-xs text-muted-foreground mt-1">
                  Diperbarui: {lastUpdated.toLocaleTimeString("id-ID")}
                </p>
              )}
              {error && <p className="text-sm text-amber-600 mt-1">{error}</p>}
            </div>
            <div className="flex flex-col items-end gap-1">
              <Button
                size="sm"
                variant="outline"
                disabled={geocoding}
                onClick={async () => {
                  setGeocoding(true)
                  setGeocodeResult(null)
                  try {
                    const res = await adminApi.geocodeDonations()
                    const { geocoded, total } = res.data.data
                    setGeocodeResult(`Berhasil: ${geocoded} dari ${total} donasi diperbarui koordinatnya`)
                  } catch {
                    setGeocodeResult("Gagal melakukan geocoding")
                  } finally {
                    setGeocoding(false)
                  }
                }}
              >
                {geocoding ? (
                  <><Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />Memproses...</>
                ) : (
                  <><MapPin className="w-3.5 h-3.5 mr-1.5" />Sinkronisasi Koordinat Peta</>
                )}
              </Button>
              {geocodeResult && (
                <p className="text-xs text-muted-foreground">{geocodeResult}</p>
              )}
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {stats.map((stat, idx) => {
              const Icon = stat.icon
              return (
                <Card key={idx}>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">{stat.label}</p>
                        <p className="text-2xl font-bold text-foreground mt-1">
                          {!ready && stat.label.includes("Donasi") ? "…" : stat.value}
                        </p>
                      </div>
                      <Icon className={`w-8 h-8 ${stat.color} opacity-20`} />
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CardTitle>Donasi per Bulan</CardTitle>
                <CardDescription>Data dari Supabase</CardDescription>
              </CardHeader>
              <CardContent>
                {chartData.length === 0 ? (
                  <p className="text-center py-16 text-muted-foreground text-sm">Belum ada data donasi</p>
                ) : (
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Line type="monotone" dataKey="donations" stroke="#10b981" name="Total" />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Donasi Terverifikasi</CardTitle>
              </CardHeader>
              <CardContent>
                {userChartData.length === 0 ? (
                  <p className="text-center py-16 text-muted-foreground text-sm">Belum ada data</p>
                ) : (
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={userChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="donations" fill="#10b981" name="Donasi" />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="pending" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="users">Pengguna</TabsTrigger>
              <TabsTrigger value="distribution">Distribusi</TabsTrigger>
              <TabsTrigger value="reports">Laporan</TabsTrigger>
            </TabsList>

            <TabsContent value="pending">
              <Card>
                <CardHeader>
                  <CardTitle>Donasi Menunggu Verifikasi</CardTitle>
                  <CardDescription>{pendingVerifications.length} donasi menunggu</CardDescription>
                </CardHeader>
                <CardContent>
                  {!ready ? (
                    <p className="text-muted-foreground text-sm">Memuat...</p>
                  ) : pendingVerifications.length === 0 ? (
                    <p className="text-muted-foreground text-sm">Tidak ada donasi pending</p>
                  ) : (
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
                          <Link href="/admin/verifikasi">
                            <Button size="sm">Verifikasi</Button>
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="users">
              <Card>
                <CardHeader>
                  <CardTitle>Manajemen Pengguna</CardTitle>
                  <CardDescription>{summary.totalUsers} pengguna terdaftar</CardDescription>
                </CardHeader>
                <CardContent>
                  <Link href="/admin/pengguna">
                    <Button className="w-full">Buka Manajemen Pengguna</Button>
                  </Link>
                </CardContent>
              </Card>
            </TabsContent>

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
