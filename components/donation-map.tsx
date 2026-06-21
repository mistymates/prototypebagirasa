"use client"

import { useEffect } from "react"
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet"
import L from "leaflet"
import "leaflet/dist/leaflet.css"

// Fix default marker icons broken by webpack
// eslint-disable-next-line @typescript-eslint/no-explicit-any
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
})

const userIcon = L.divIcon({
  html: `<div style="background:#10b981;width:16px;height:16px;border-radius:50%;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.4)"></div>`,
  className: "",
  iconSize: [16, 16],
  iconAnchor: [8, 8],
})

export interface DonationPin {
  id: string
  foodName: string
  donor: string
  quantity: string
  latitude: number
  longitude: number
  distanceKm?: number
}

export interface UserPosition {
  latitude: number
  longitude: number
}

function RecenterMap({ center }: { center: [number, number] }) {
  const map = useMap()
  useEffect(() => {
    map.setView(center, map.getZoom())
  }, [center, map])
  return null
}

export function DonationMap({
  donations,
  userPosition,
}: {
  donations: DonationPin[]
  userPosition: UserPosition | null
}) {
  const defaultCenter: [number, number] = userPosition
    ? [userPosition.latitude, userPosition.longitude]
    : [-6.2088, 106.8456] // Jakarta default

  return (
    <MapContainer
      center={defaultCenter}
      zoom={13}
      style={{ height: "420px", width: "100%", borderRadius: "8px", zIndex: 0 }}
      scrollWheelZoom
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />

      {userPosition && (
        <>
          <RecenterMap center={[userPosition.latitude, userPosition.longitude]} />
          <Marker position={[userPosition.latitude, userPosition.longitude]} icon={userIcon}>
            <Popup>
              <strong>Lokasi Anda</strong>
            </Popup>
          </Marker>
        </>
      )}

      {donations.map((d) => (
        <Marker key={d.id} position={[d.latitude, d.longitude]}>
          <Popup>
            <div className="text-sm">
              <p className="font-semibold">{d.foodName}</p>
              <p className="text-gray-500">Dari: {d.donor}</p>
              <p>{d.quantity}</p>
              {d.distanceKm != null && (
                <p className="text-green-600 font-medium mt-1">
                  {d.distanceKm < 1
                    ? `${Math.round(d.distanceKm * 1000)} m dari Anda`
                    : `${d.distanceKm.toFixed(1)} km dari Anda`}
                </p>
              )}
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}
