"use client"

import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from "next/link"
import { Plus, Package, PackageCheck, ShieldCheck, Clock, ArrowRight } from "lucide-react"
import { DashboardHero, EmptyState, StatCard } from "@/components/app-ui"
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

  const v = (n: number) => (!ready ? "…" : n)

  return (
    <>
      <Navbar userRole="donor" />
      <div className="min-h-screen app-canvas">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <DashboardHero
            role="Donatur"
            name={userName}
            description="Pantau donasi Anda dari verifikasi sampai diterima oleh penerima."
            actions={
              <>
                <Button asChild className="bg-kuning text-daun hover:bg-kuning/90">
                  <Link href="/donor/donasi-baru">
                    <Plus className="w-4 h-4" />
                    Donasi baru
                  </Link>
                </Button>
                <Button asChild variant="outline" className="border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white">
                  <Link href="/donor/permintaan">Permintaan masuk</Link>
                </Button>
              </>
            }
          >
            {error && <p className="mt-3 text-sm text-kuning">{error}</p>}
          </DashboardHero>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard label="Total donasi" value={v(total)} icon={Package} tone="green" />
            <StatCard label="Terverifikasi" value={v(verified)} icon={ShieldCheck} tone="blue" />
            <StatCard label="Dikirim / diterima" value={v(completed)} icon={PackageCheck} tone="green" />
            <StatCard label="Menunggu verifikasi" value={v(pending)} icon={Clock} tone="amber" />
          </div>

          <Tabs defaultValue="recent" className="w-full gap-4">
            <TabsList className="grid w-full grid-cols-3 sm:w-[520px]">
              <TabsTrigger value="recent">Donasi terbaru</TabsTrigger>
              <TabsTrigger value="active">Sedang berlangsung</TabsTrigger>
              <TabsTrigger value="completed">Selesai</TabsTrigger>
            </TabsList>

            <TabsContent value="recent">
              <DonationList
                title="Donasi terbaru"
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
                title="Sedang berlangsung"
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
          <EmptyState icon={Package} title={emptyMessage} />
        ) : (
          <div className="divide-y divide-border/80">
            {items.map((donation) => (
              <div
                key={donation.id}
                className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-semibold text-daun">{donation.foodName}</h4>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${getStatusColor(donation.status)}`}>
                      {getStatusLabel(donation.status)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {donation.quantity} · {donation.recipient ?? "Belum ada penerima"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">{donation.submittedDate}</p>
                </div>
                <Button asChild variant="outline" size="sm" className="shrink-0">
                  <Link href={`/donor/lacakan/${donation.id}`}>
                    Lacak
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
