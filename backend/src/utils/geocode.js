async function nominatimSearch(query) {
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1&countrycodes=id`
  const res = await fetch(url, { headers: { "User-Agent": "BagiRasa/1.0 (thesis-prototype)" } })
  return res.json()
}

export async function geocodeLocation(locationText) {
  if (!locationText) return { latitude: null, longitude: null }
  try {
    let data = await nominatimSearch(locationText + ", Indonesia")
    if (data.length > 0) {
      return { latitude: parseFloat(data[0].lat), longitude: parseFloat(data[0].lon) }
    }
    const parts = locationText.split(",").map((s) => s.trim())
    if (parts.length > 1) {
      const shortQuery = parts.slice(-2).join(", ")
      data = await nominatimSearch(shortQuery + ", Indonesia")
      if (data.length > 0) {
        console.log(`[geocode] fallback berhasil untuk "${shortQuery}"`)
        return { latitude: parseFloat(data[0].lat), longitude: parseFloat(data[0].lon) }
      }
    }
    console.warn(`[geocode] tidak ada hasil untuk: "${locationText}"`)
  } catch (err) {
    console.error("[geocode] error:", err.message)
  }
  return { latitude: null, longitude: null }
}

export function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}
