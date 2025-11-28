"use client"

import { useState } from "react"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Heart, MapPin, Clock, ArrowRight } from "lucide-react"
import Link from "next/link"

export default function DonationAvailablePage() {
  const [searchLocation, setSearchLocation] = useState("")
  const [sortBy, setSortBy] = useState("nearest")

  const donations = [
    {
      id: 1,
      foodName: "Nasi Kuning",
      quantity: "10 porsi",
      category: "Makanan Masak",
      distance: "2.3 km",
      location: "Jakarta Pusat",
      expiryTime: "3 jam",
      donor: "Restoran Mak Cik",
      expiry: "2024-11-15 18:00",
      image: "/food-donation.jpg",
      rating: 4.8,
      reviews: 45,
    },
    {
      id: 2,
      foodName: "Sup Ayam",
      quantity: "20 porsi",
      category: "Makanan Masak",
      distance: "5.1 km",
      location: "Jakarta Timur",
      expiryTime: "6 jam",
      donor: "Dapur Bersama",
      expiry: "2024-11-15 21:00",
      image: "/bowl-of-comforting-soup.png",
      rating: 4.9,
      reviews: 67,
    },
    {
      id: 3,
      foodName: "Buah-Buahan Segar",
      quantity: "15 kg",
      category: "Makanan Mentah",
      distance: "1.8 km",
      location: "Jakarta Pusat",
      expiryTime: "2 jam",
      donor: "Toko Buah Segar",
      expiry: "2024-11-15 17:00",
      image: "/fresh-fruits.png",
      rating: 4.7,
      reviews: 34,
    },
    {
      id: 4,
      foodName: "Roti Tawar",
      quantity: "50 biji",
      category: "Makanan Kemasan",
      distance: "3.5 km",
      location: "Jakarta Selatan",
      expiryTime: "8 jam",
      donor: "Bakery Roti Asli",
      expiry: "2024-11-15 23:00",
      image: "/placeholder.svg?height=200&width=200",
      rating: 4.6,
      reviews: 28,
    },
    {
      id: 5,
      foodName: "Mie Goreng",
      quantity: "15 porsi",
      category: "Makanan Masak",
      distance: "4.2 km",
      location: "Jakarta Barat",
      expiryTime: "5 jam",
      donor: "Warung Mie 123",
      expiry: "2024-11-15 20:00",
      image: "/placeholder.svg?height=200&width=200",
      rating: 4.5,
      reviews: 19,
    },
  ]

  const filteredDonations = donations
    .filter((d) => d.location.toLowerCase().includes(searchLocation.toLowerCase()) || searchLocation === "")
    .sort((a, b) => {
      if (sortBy === "nearest") {
        return Number.parseFloat(a.distance) - Number.parseFloat(b.distance)
      } else if (sortBy === "soonest") {
        return new Date(a.expiry).getTime() - new Date(b.expiry).getTime()
      } else if (sortBy === "rating") {
        return b.rating - a.rating
      }
      return 0
    })

  return (
    <>
      <Navbar userRole="recipient" userName="Budi Santoso" />
      <div className="min-h-screen bg-secondary">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Donasi Makanan Tersedia</h1>
            <p className="text-muted-foreground">Temukan donasi makanan di sekitar lokasi Anda</p>
          </div>

          {/* Search & Filter */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-2 block">Cari Lokasi</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Cari berdasar lokasi..."
                      value={searchLocation}
                      onChange={(e) => setSearchLocation(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-2 block">Urutkan Berdasarkan</label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground"
                  >
                    <option value="nearest">Terdekat</option>
                    <option value="soonest">Akan Kedaluwarsa</option>
                    <option value="rating">Rating Tertinggi</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results Summary */}
          <div className="mb-6">
            <p className="text-sm text-muted-foreground">Menampilkan {filteredDonations.length} donasi tersedia</p>
          </div>

          {/* Donations Grid */}
          {filteredDonations.length === 0 ? (
            <Card>
              <CardContent className="pt-12 text-center pb-12">
                <Heart className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground">Tidak ada donasi ditemukan di lokasi tersebut</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredDonations.map((donation) => (
                <Card key={donation.id} className="hover:shadow-lg transition flex flex-col overflow-hidden">
                  {/* Image */}
                  <div className="w-full h-40 bg-muted overflow-hidden">
                    <img
                      src={donation.image || "/placeholder.svg"}
                      alt={donation.foodName}
                      className="w-full h-full object-cover hover:scale-105 transition"
                    />
                  </div>

                  <CardContent className="pt-4 flex flex-col flex-1">
                    {/* Title & Category */}
                    <div className="mb-2">
                      <h3 className="text-lg font-semibold text-foreground line-clamp-1">{donation.foodName}</h3>
                      <p className="text-xs text-muted-foreground">{donation.category}</p>
                    </div>

                    {/* Rating */}
                    <div className="flex items-center gap-1 mb-3">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <span key={i} className={`text-xs ${i < Math.floor(donation.rating) ? "⭐" : "☆"}`}>
                            {i < Math.floor(donation.rating) ? "★" : "☆"}
                          </span>
                        ))}
                      </div>
                      <span className="text-xs text-muted-foreground">({donation.reviews})</span>
                    </div>

                    {/* Info */}
                    <div className="space-y-2 mb-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Heart className="w-4 h-4 text-muted-foreground" />
                        <span>{donation.quantity}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span className="text-xs">
                          {donation.distance} • {donation.location}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-muted-foreground text-red-500" />
                        <span className="text-xs font-medium text-red-500">
                          Kedaluwarsa dalam {donation.expiryTime}
                        </span>
                      </div>
                    </div>

                    {/* Donor Info */}
                    <div className="mb-4 p-2 bg-secondary rounded text-xs">
                      <p className="text-muted-foreground">
                        Dari: <span className="font-medium text-foreground">{donation.donor}</span>
                      </p>
                    </div>

                    {/* CTA */}
                    <Link href={`/recipient/donasi/${donation.id}`} className="mt-auto">
                      <Button className="w-full" size="sm">
                        Ajukan Permohonan <ArrowRight className="w-3 h-3 ml-2" />
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
