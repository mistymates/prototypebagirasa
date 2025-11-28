"use client"

import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, MapPin, Calendar, Users, Truck, CheckCircle2, Clock } from "lucide-react"
import Link from "next/link"

export default function TrackingPage({ params }: { params: { id: string } }) {
  const donationId = params.id

  const donation = {
    id: donationId,
    foodName: "Nasi Goreng",
    quantity: "20 porsi",
    category: "Makanan Masak",
    description: "Nasi goreng dengan lauk pauk lengkap",
    expiryDate: "15 Nov 2024, 18:00",
    location: "Jl. Merdeka No. 123, Jakarta Pusat",
    recipient: "Shelter ABC",
    recipientPhone: "+62 812-9876-5432",
    recipientAddress: "Jl. Sosial No. 45, Jakarta Pusat",
    driver: "Budi Santoso",
    driverPhone: "+62 812-1234-5678",
    image: "/food-donation.jpg",
  }

  const timeline = [
    {
      step: 1,
      status: "Donasi Diterima",
      time: "15 Nov 2024, 10:00",
      completed: true,
    },
    {
      step: 2,
      status: "Terverifikasi Admin",
      time: "15 Nov 2024, 11:30",
      completed: true,
    },
    {
      step: 3,
      status: "Pickup Driver",
      time: "15 Nov 2024, 14:00",
      completed: true,
    },
    {
      step: 4,
      status: "Sedang Dikirim",
      time: "15 Nov 2024, 14:30",
      completed: true,
    },
    {
      step: 5,
      status: "Diterima Penerima",
      time: "15 Nov 2024, 16:00",
      completed: true,
    },
  ]

  return (
    <>
      <Navbar userRole="donor" userName="John Doe" />
      <div className="min-h-screen bg-secondary">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <Link href="/donor/riwayat" className="inline-flex items-center gap-2 text-primary hover:underline mb-4">
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Riwayat
          </Link>

          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Lacak Donasi</h1>
            <p className="text-muted-foreground">Pantau status donasi Anda secara real-time</p>
          </div>

          {/* Donation Summary */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row gap-6">
                <div className="w-full md:w-40 h-40 bg-muted rounded-lg flex-shrink-0 overflow-hidden">
                  <img
                    src={donation.image || "/placeholder.svg"}
                    alt={donation.foodName}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-foreground mb-2">{donation.foodName}</h2>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Jumlah</p>
                      <p className="font-semibold text-foreground">{donation.quantity}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Kategori</p>
                      <p className="font-semibold text-foreground">{donation.category}</p>
                    </div>
                    <div className="md:col-span-2">
                      <p className="text-sm text-muted-foreground">Deskripsi</p>
                      <p className="font-semibold text-foreground">{donation.description}</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Tracking Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {timeline.map((item, idx) => (
                  <div key={item.step} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                          item.completed ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {item.completed ? <CheckCircle2 className="w-6 h-6" /> : <Clock className="w-5 h-5" />}
                      </div>
                      {idx < timeline.length - 1 && (
                        <div className={`w-1 h-12 mt-2 ${item.completed ? "bg-primary" : "bg-muted"}`} />
                      )}
                    </div>

                    <div className="pb-6">
                      <p className="font-semibold text-foreground">{item.status}</p>
                      <p className="text-sm text-muted-foreground">{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Details */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Pickup Location */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Lokasi Pickup
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Alamat Pickup</p>
                    <p className="font-medium text-foreground">{donation.location}</p>
                  </div>
                  <Button className="w-full bg-transparent" variant="outline">
                    Buka di Google Maps
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Expiry Date */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Tanggal Kedaluwarsa
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Harus diterima sebelum</p>
                    <p className="font-medium text-foreground text-lg">{donation.expiryDate}</p>
                  </div>
                  <div className="text-xs text-amber-600 bg-amber-50 p-2 rounded">
                    ⚠️ Waktu pengiriman harus selesai sebelum tanggal kedaluwarsa
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recipient Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Informasi Penerima
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Nama</p>
                    <p className="font-medium text-foreground">{donation.recipient}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Alamat</p>
                    <p className="font-medium text-foreground text-sm">{donation.recipientAddress}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Telepon</p>
                    <p className="font-medium text-foreground">{donation.recipientPhone}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Driver Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="w-5 h-5" />
                  Informasi Driver
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Nama Driver</p>
                    <p className="font-medium text-foreground">{donation.driver}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Nomor Telepon</p>
                    <p className="font-medium text-foreground">{donation.driverPhone}</p>
                  </div>
                  <Button className="w-full bg-transparent" variant="outline">
                    Hubungi Driver
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  )
}
