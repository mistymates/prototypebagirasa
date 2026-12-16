"use client"

import { useState, useEffect, useCallback } from "react"
import dynamic from "next/dynamic"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Heart, MapPin, Clock, ArrowRight, Map, MapPinOff, Locate } from "lucide-react"
import { portionLabel } from "@/lib/donations/types"
import Link from "next/link"
import { useDonations } from "@/lib/hooks/use-donations"
import { useAuth } from "@/lib/hooks/use-auth"
import type { DonationPin, UserPosition } from "@/components/donation-map"

// Leaflet harus di-import secara dinamis (tidak bisa SSR)
const DonationMap = dynamic(
  () => import("@/components/donation-map").then((m) => m.DonationMap),
  { ssr: false, loading: () => <div className="h-[420px] bg-muted rounded-lg flex items-center justify-center text-muted-foreground text-sm">Memuat peta...</div> },
)

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export default function DonationAvailablePage() {
  const [searchLocation, setSearchLocation] = useState("")
  const [sortBy, setSortBy] = useState("nearest")
  const [showMap, setShowMap] = useState(false)
  const [userPosition, setUserPosition] = useState<UserPosition | null>(null)
  const [locating, setLocating] = useState(false)
  const [locateError, setLocateError] = useState<string | null>(null)

  const { verified, ready, error } = useDonations("recipient")
  const { userRole, userName } = useAuth()

  const requestGeolocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocateError("Browser tidak mendukung geolokasi")
      return
    }
    setLocating(true)
    setLocateError(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserPosition({ latitude: pos.coords.latitude, longitude: pos.coords.longitude })
        setLocating(false)
      },
      () => {
        setLocateError("Izin lokasi ditolak atau tidak tersedia")
        setLocating(false)
      },
      { timeout: 10000 },
    )
  }, [])

  // Minta lokasi otomatis saat pertama kali halaman dibuka
  useEffect(() => {
    requestGeolocation()
  }, [requestGeolocation])

  // Hitung jarak dari posisi user ke tiap donasi
  const donations = verified.map((d) => {
    let distanceKm: number | undefined = undefined
    if (userPosition && d.latitude != null && d.longitude != null) {
      distanceKm = haversineKm(userPosition.latitude, userPosition.longitude, d.latitude, d.longitude)
    }
    return {
      id: d.id,
      foodName: d.foodName,
      quantity: portionLabel(d),
      category: d.category,
      location: d.location,
      expiryTime: d.expiryTime || "—",
      donor: d.donor,
      expiry: d.expiryDate,
      image: d.image,
      rating: d.rating ?? 4.5,
      reviews: d.reviews ?? 0,
      latitude: d.latitude,
      longitude: d.longitude,
      distanceKm,
      distanceLabel:
        distanceKm == null
          ? d.distance ?? "—"
          : distanceKm < 1
          ? `${Math.round(distanceKm * 1000)} m`
          : `${distanceKm.toFixed(1)} km`,
    }
  })

  const filteredDonations = donations
    .filter(
      (d) =>
        d.location.toLowerCase().includes(searchLocation.toLowerCase()) || searchLocation === "",
    )
    .sort((a, b) => {
      if (sortBy === "nearest") {
        if (a.distanceKm != null && b.distanceKm != null) return a.distanceKm - b.distanceKm
        if (a.distanceKm != null) return -1
        if (b.distanceKm != null) return 1
        return 0
      }
      if (sortBy === "soonest") return new Date(a.expiry).getTime() - new Date(b.expiry).getTime()
      if (sortBy === "rating") return b.rating - a.rating
      return 0
    })

  const mapPins: DonationPin[] = filteredDonations
    .filter((d): d is typeof d & { latitude: number; longitude: number } => d.latitude != null && d.longitude != null)
    .map((d) => ({
      id: d.id,
      foodName: d.foodName,
      donor: d.donor,
      quantity: portionLabel(d),
      latitude: d.latitude,
      longitude: d.longitude,
      distanceKm: d.distanceKm,
    }))

  return (
    <>
      <Navbar userRole={userRole} userName={userName} />
      <div className="min-h-screen app-canvas">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-daun">Donasi Makanan Tersedia</h1>
            <p className="text-muted-foreground">
              Hanya donasi yang sudah diverifikasi admin dan dinyatakan layak konsumsi
            </p>
            {error && <p className="text-sm text-amber-600 mt-2">{error}</p>}
          </div>

          {/* Geolocation status bar */}
          <div className="flex items-center gap-3 mb-4">
            {userPosition ? (
              <span className="flex items-center gap-1.5 text-sm text-green-600 font-medium">
                <MapPin className="w-4 h-4" />
                Lokasi terdeteksi — jarak dihitung dari posisi Anda
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPinOff className="w-4 h-4" />
                {locateError ?? "Mendeteksi lokasi..."}
              </span>
            )}
            {!userPosition && !locating && (
              <Button size="sm" variant="outline" onClick={requestGeolocation}>
                <Locate className="w-3.5 h-3.5 mr-1.5" />
                Izinkan Lokasi
              </Button>
            )}
          </div>

          {/* Search & Filter */}
          <Card className="mb-4">
            <CardContent className="pt-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-2 block">
                    Cari Lokasi
                  </label>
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
                  <label className="text-sm font-medium text-muted-foreground mb-2 block">
                    Urutkan Berdasarkan
                  </label>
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

          {/* Map toggle */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">
              Menampilkan {filteredDonations.length} donasi tersedia
            </p>
            <Button
              size="sm"
              variant={showMap ? "default" : "outline"}
              onClick={() => setShowMap((v) => !v)}
              className="gap-2"
            >
              <Map className="w-4 h-4" />
              {showMap ? "Sembunyikan Peta" : "Tampilkan Peta"}
            </Button>
          </div>

          {/* Map */}
          {showMap && (
            <Card className="mb-6 overflow-hidden">
              <CardContent className="p-0">
                {mapPins.length === 0 ? (
                  <div className="h-40 flex items-center justify-center text-sm text-muted-foreground">
                    Tidak ada donasi dengan koordinat tersedia
                  </div>
                ) : (
                  <DonationMap donations={mapPins} userPosition={userPosition} />
                )}
              </CardContent>
            </Card>
          )}

          {/* Donations Grid */}
          {!ready ? (
            <Card>
              <CardContent className="pt-12 text-center pb-12">
                <p className="text-muted-foreground">Memuat donasi terverifikasi...</p>
              </CardContent>
            </Card>
          ) : filteredDonations.length === 0 ? (
            <Card>
              <CardContent className="pt-12 text-center pb-12">
                <Heart className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground">
                  Belum ada donasi terverifikasi. Admin perlu menyetujui donasi terlebih dahulu.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredDonations.map((donation) => (
                <Card
                  key={donation.id}
                  className="pt-0 hover:border-sage transition flex flex-col overflow-hidden"
                >
                  <div className="w-full h-44 bg-muted overflow-hidden">
                    <img
                      src={donation.image || "/placeholder.svg"}
                      alt={donation.foodName}
                      className="w-full h-full object-cover hover:scale-105 transition"
                    />
                  </div>

                  <CardContent className="pt-4 flex flex-col flex-1">
                    <div className="mb-2">
                      <h3 className="text-lg font-semibold text-foreground line-clamp-1">
                        {donation.foodName}
                      </h3>
                      <p className="text-xs text-muted-foreground">{donation.category}</p>
                    </div>

                    <div className="flex items-center gap-1 mb-3">
                      {[...Array(5)].map((_, i) => (
                        <span key={i} className="text-xs">
                          {i < Math.floor(donation.rating) ? "★" : "☆"}
                        </span>
                      ))}
                      <span className="text-xs text-muted-foreground">({donation.reviews})</span>
                    </div>

                    <div className="space-y-2 mb-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Heart className="w-4 h-4 text-muted-foreground" />
                        <span>{donation.quantity}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span className="text-xs">
                          <span
                            className={
                              donation.distanceKm != null
                                ? "font-semibold text-primary"
                                : ""
                            }
                          >
                            {donation.distanceLabel}
                          </span>
                          {" • "}
                          {donation.location}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-red-500" />
                        <span className="text-xs font-medium text-red-500">
                          Kedaluwarsa: {donation.expiryTime}
                        </span>
                      </div>
                    </div>

                    <div className="mb-4 p-2 bg-secondary rounded text-xs">
                      <p className="text-muted-foreground">
                        Dari:{" "}
                        <span className="font-medium text-foreground">{donation.donor}</span>
                      </p>
                    </div>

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
