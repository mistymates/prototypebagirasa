"use client"

import { useEffect, useState } from "react"
import { Navbar } from "@/components/navbar"
import { adminApi } from "@/lib/api/admin"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import { Download, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ReportData {
  summary?: {
    totalDonations?: number
    verified?: number
    pending?: number
    rejected?: number
    deliveredDistributions?: number
  }
  chartData?: { name: string; value: number }[]
  categoryBreakdown?: { name: string; value: number }[]
  topDonors?: { name: string; donations: number }[]
}

export default function ReportsPage() {
  const [reportData, setReportData] = useState<ReportData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminApi
      .getReports()
      .then((res) => setReportData(res.data.data as ReportData))
      .catch(() => setReportData(null))
      .finally(() => setLoading(false))
  }, [])

  const colors = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6"]

  const statusChartData = (reportData?.chartData ?? []).map((c, i) => ({
    ...c,
    color: colors[i % colors.length],
  }))

  const categoryData = (reportData?.categoryBreakdown ?? []).map((c, i) => ({
    ...c,
    color: colors[i % colors.length],
  }))

  const topDonors = reportData?.topDonors ?? []

  const stats = [
    {
      label: "Total Donasi",
      value: loading ? "…" : String(reportData?.summary?.totalDonations ?? 0),
    },
    {
      label: "Terverifikasi",
      value: loading ? "…" : String(reportData?.summary?.verified ?? 0),
    },
    {
      label: "Distribusi Terkirim",
      value: loading ? "…" : String(reportData?.summary?.deliveredDistributions ?? 0),
    },
    {
      label: "Donasi Ditolak",
      value: loading ? "…" : String(reportData?.summary?.rejected ?? 0),
    },
  ]

  return (
    <>
      <Navbar userRole="admin" />
      <div className="min-h-screen app-canvas">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-daun">Laporan & Statistik</h1>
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
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Charts */}
          <Tabs defaultValue="status" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="status">Status Donasi</TabsTrigger>
              <TabsTrigger value="category">Kategori</TabsTrigger>
              <TabsTrigger value="detailed">Detail</TabsTrigger>
            </TabsList>

            {/* Status Tab */}
            <TabsContent value="status">
              <Card>
                <CardHeader>
                  <CardTitle>Distribusi Status Donasi</CardTitle>
                </CardHeader>
                <CardContent>
                  {statusChartData.length === 0 ? (
                    <p className="text-center py-16 text-muted-foreground text-sm">Belum ada data donasi</p>
                  ) : (
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={statusChartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar dataKey="value" name="Jumlah">
                          {statusChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Category Tab */}
            <TabsContent value="category">
              <Card>
                <CardHeader>
                  <CardTitle>Distribusi Donasi Berdasarkan Kategori</CardTitle>
                </CardHeader>
                <CardContent>
                  {categoryData.length === 0 ? (
                    <p className="text-center py-16 text-muted-foreground text-sm">Belum ada data kategori</p>
                  ) : (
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
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Detailed Tab */}
            <TabsContent value="detailed" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Top Donatur</CardTitle>
                  <CardDescription>Donatur dengan kontribusi terbanyak</CardDescription>
                </CardHeader>
                <CardContent>
                  {topDonors.length === 0 ? (
                    <p className="text-center py-8 text-muted-foreground text-sm">Belum ada data donatur</p>
                  ) : (
                    <div className="space-y-3">
                      {topDonors.map((donor, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2 border-b">
                          <div>
                            <p className="font-medium text-foreground">{donor.name}</p>
                            <p className="text-xs text-muted-foreground">{donor.donations} donasi</p>
                          </div>
                          <span className="text-xs font-semibold text-primary">#{idx + 1}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  )
}
