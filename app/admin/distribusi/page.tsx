"use client"

import { useCallback, useEffect, useState } from "react"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Truck, MapPin, Clock, CheckCircle2, Search } from "lucide-react"
import { adminApi } from "@/lib/api/admin"
import { useDonations } from "@/lib/hooks/use-donations"

interface DistributionItem {
  id: string
  donor: string
  recipient: string
  foodName: string
  quantity: string
  driver: string
  driverPhone: string
  status: string
  pickupTime: string
  deliveryTime: string
  distance: string
  donationId?: string
}

export default function DistributionPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTab, setSelectedTab] = useState("all")
  const [distributions, setDistributions] = useState<DistributionItem[]>([])
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { verified } = useDonations("admin")

  const loadDistributions = useCallback(async () => {
    try {
      const res = await adminApi.listDistributions()
      setDistributions(res.data.data as DistributionItem[])
      setError(null)
    } catch (err) {
      setDistributions(
        verified.map((d) => ({
          id: d.id,
          donationId: d.id,
          donor: d.donor,
          recipient: d.recipient ?? "Belum ada penerima",
          foodName: d.foodName,
          quantity: d.quantity,
          driver: "—",
          driverPhone: "—",
          status: "pending",
          pickupTime: "Belum dijadwalkan",
          deliveryTime: "-",
          distance: d.distance ?? "—",
        })),
      )
      setError(err instanceof Error ? err.message : "Memakai data lokal")
    } finally {
      setReady(true)
    }
  }, [verified])

  useEffect(() => {
    loadDistributions()
  }, [loadDistributions])

  const handleSchedule = async (donationId: string) => {
    try {
      await adminApi.createDistribution({ donationId })
      await loadDistributions()
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal membuat distribusi")
    }
  }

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
      <Navbar userRole="admin" />
      <div className="min-h-screen bg-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Manajemen Distribusi</h1>
            <p className="text-muted-foreground">
              Donasi terverifikasi siap dijadwalkan. Buat distribusi baru dari daftar verified.
            </p>
            {error && <p className="text-sm text-amber-600 mt-2">{error}</p>}
          </div>

          {verified.length > 0 && (
            <Card className="mb-6">
              <CardContent className="pt-6">
                <p className="text-sm font-medium mb-3">Donasi verified — buat distribusi:</p>
                <div className="flex flex-wrap gap-2">
                  {verified.map((d) => (
                    <Button key={d.id} size="sm" variant="outline" onClick={() => handleSchedule(d.id)}>
                      {d.foodName}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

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

          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-muted-foreground">Total</p>
                <p className="text-2xl font-bold">{distributions.length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-amber-600">
                  {distributions.filter((d) => d.status === "pending").length}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-muted-foreground">Sedang Dikirim</p>
                <p className="text-2xl font-bold text-blue-600">
                  {distributions.filter((d) => d.status === "in-transit").length}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-muted-foreground">Diterima</p>
                <p className="text-2xl font-bold text-green-600">
                  {distributions.filter((d) => d.status === "delivered").length}
                </p>
              </CardContent>
            </Card>
          </div>

          <Tabs value={selectedTab} onValueChange={setSelectedTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">Semua</TabsTrigger>
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="in-transit">Sedang Dikirim</TabsTrigger>
              <TabsTrigger value="delivered">Diterima</TabsTrigger>
            </TabsList>

            <TabsContent value={selectedTab} className="space-y-4">
              {!ready ? (
                <Card>
                  <CardContent className="pt-12 text-center pb-12">
                    <p className="text-muted-foreground">Memuat...</p>
                  </CardContent>
                </Card>
              ) : filteredDistributions.length === 0 ? (
                <Card>
                  <CardContent className="pt-12 text-center pb-12">
                    <p className="text-muted-foreground">Belum ada distribusi</p>
                  </CardContent>
                </Card>
              ) : (
                filteredDistributions.map((dist) => {
                  const statusInfo = getStatusInfo(dist.status)
                  return (
                    <Card key={dist.id} className="hover:shadow-md transition">
                      <CardContent className="pt-6">
                        <div className="grid md:grid-cols-2 gap-6">
                          <div>
                            <h3 className="font-semibold text-lg mb-2">{dist.foodName}</h3>
                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusInfo.color}`}>
                              {statusInfo.label}
                            </span>
                            <p className="text-sm text-muted-foreground mt-2">{dist.quantity}</p>
                            <div className="mt-4 space-y-2 text-sm">
                              <p>
                                <Truck className="w-4 h-4 inline mr-2" />
                                Driver: {dist.driver} ({dist.driverPhone})
                              </p>
                              <p>
                                <MapPin className="w-4 h-4 inline mr-2" />
                                Jarak: {dist.distance}
                              </p>
                              <p>
                                <Clock className="w-4 h-4 inline mr-2" />
                                Pickup: {dist.pickupTime}
                              </p>
                            </div>
                          </div>
                          <div className="space-y-2 text-sm">
                            <p>
                              <span className="text-muted-foreground">Donatur:</span> {dist.donor}
                            </p>
                            <p>
                              <span className="text-muted-foreground">Penerima:</span> {dist.recipient}
                            </p>
                            <p>
                              <span className="text-muted-foreground">Estimasi sampai:</span> {dist.deliveryTime}
                            </p>
                            {dist.status === "pending" && (
                              <Button
                                className="w-full mt-4"
                                onClick={() =>
                                  adminApi.updateDistribution(dist.id, { status: "in-transit" }).then(loadDistributions)
                                }
                              >
                                Mulai Pengiriman
                              </Button>
                            )}
                            {dist.status === "in-transit" && (
                              <Button
                                className="w-full mt-4"
                                variant="outline"
                                onClick={() =>
                                  adminApi.updateDistribution(dist.id, { status: "delivered" }).then(loadDistributions)
                                }
                              >
                                <CheckCircle2 className="w-4 h-4 mr-2" />
                                Tandai Terkirim
                              </Button>
                            )}
                          </div>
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
