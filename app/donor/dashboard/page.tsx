"use client"

import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from "next/link"
import { Plus, TrendingUp, Users, CheckCircle2, AlertCircle, ArrowRight } from "lucide-react"
import { useDonations } from "@/lib/hooks/use-donations"
import { useAuth } from "@/lib/hooks/use-auth"
import type { Donation } from "@/lib/donations/types"

export default function DonorDashboard() {
  const { userName } = useAuth()
  const { donations, ready, error } = useDonations("donor")

  const total = donations.length
  const verified = donations.filter((d) => d.status === "verified").length
  const pending = donations.filter((d) => d.status === "pending").length
  const completed = donations.filter((d) => ["diterima", "dikirim"].includes(d.status)).length

  const stats = [
    { label: "Total Donasi", value: String(total), icon: TrendingUp, color: "text-primary" },
    { label: "Terverifikasi", value: String(verified), icon: CheckCircle2, color: "text-green-600" },
    { label: "Selesai / Dikirim", value: String(completed), icon: Users, color: "text-blue-600" },
    { label: "Pending", value: String(pending), icon: AlertCircle, color: "text-amber-600" },
  ]

  const recentDonations = donations.slice(0, 5)
  const activeDonations = donations.filter((d) =>
    ["pending", "verified", "dikirim"].includes(d.status),
  )
  const completedDonations = donations.filter((d) => d.status === "diterima")

  const getStatusColor = (status: string) => {
    switch (status) {
      case "diterima":
        return "bg-green-100 text-green-800"
      case "dikirim":
        return "bg-blue-100 text-blue-800"
      case "verified":
        return "bg-amber-100 text-amber-800"
      case "rejected":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusLabel = (status: string) => {
    const map: Record<string, string> = {
      pending: "Menunggu",
      verified: "Terverifikasi",
      rejected: "Ditolak",
      dikirim: "Dikirim",
      diterima: "Diterima",
    }
    return map[status] ?? status
  }

  return (
    <>
      <Navbar userRole="donor" />
      <div className="min-h-screen bg-secondary">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Dashboard Donatur</h1>
              <p className="text-muted-foreground">
                Halo, {userName}! Pantau aktivitas donasi Anda
              </p>
              {error && <p className="text-sm text-amber-600 mt-1">{error}</p>}
            </div>
            <Link href="/donor/donasi-baru">
              <Button className="mt-4 sm:mt-0">
                <Plus className="w-4 h-4 mr-2" />
                Donasi Baru
              </Button>
            </Link>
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
                          {!ready ? "…" : stat.value}
                        </p>
                      </div>
                      <Icon className={`w-8 h-8 ${stat.color} opacity-20`} />
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          <Tabs defaultValue="recent" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="recent">Donasi Terbaru</TabsTrigger>
              <TabsTrigger value="active">Sedang Berlangsung</TabsTrigger>
              <TabsTrigger value="completed">Selesai</TabsTrigger>
            </TabsList>

            <TabsContent value="recent">
              <DonationList
                title="Donasi Terbaru"
                description="Riwayat donasi Anda yang paling baru"
                items={recentDonations}
                ready={ready}
                emptyMessage="Belum ada donasi. Mulai dengan Donasi Baru."
                getStatusColor={getStatusColor}
                getStatusLabel={getStatusLabel}
              />
            </TabsContent>

            <TabsContent value="active">
              <DonationList
                title="Sedang Berlangsung"
                description="Donasi yang masih dalam proses"
                items={activeDonations}
                ready={ready}
                emptyMessage="Tidak ada donasi yang sedang berlangsung"
                getStatusColor={getStatusColor}
                getStatusLabel={getStatusLabel}
              />
            </TabsContent>

            <TabsContent value="completed">
              <DonationList
                title="Selesai"
                description="Donasi yang sudah diterima penerima"
                items={completedDonations}
                ready={ready}
                emptyMessage="Belum ada donasi selesai"
                getStatusColor={getStatusColor}
                getStatusLabel={getStatusLabel}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  )
}

function DonationList({
  title,
  description,
  items,
  ready,
  emptyMessage,
  getStatusColor,
  getStatusLabel,
}: {
  title: string
  description: string
  items: Donation[]
  ready: boolean
  emptyMessage: string
  getStatusColor: (s: string) => string
  getStatusLabel: (s: string) => string
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {!ready ? (
          <p className="text-center py-8 text-muted-foreground">Memuat...</p>
        ) : items.length === 0 ? (
          <p className="text-center py-12 text-muted-foreground">{emptyMessage}</p>
        ) : (
          <div className="space-y-4">
            {items.map((donation) => (
              <div
                key={donation.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-secondary transition"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-semibold text-foreground">{donation.foodName}</h4>
                    <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(donation.status)}`}>
                      {getStatusLabel(donation.status)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {donation.quantity} • {donation.recipient ?? "—"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">{donation.submittedDate}</p>
                </div>
                <Link href={`/donor/lacakan/${donation.id}`}>
                  <Button variant="ghost" size="sm">
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
