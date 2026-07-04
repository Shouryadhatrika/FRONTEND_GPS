// Geofence breach detection logic — decoupled from Leaflet
// Uses plain lat/lng and geofence shape data for maximum portability

import type { Geofence } from "@/types"

interface LatLng {
  lat: number
  lng: number
}

/**
 * Check if a point is inside a circle (using haversine distance)
 */
export function isPointInCircle(point: LatLng, center: [number, number], radiusMeters: number): boolean {
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const R = 6371e3 // Earth's radius in meters

  const φ1 = toRad(point.lat)
  const φ2 = toRad(center[0])
  const Δφ = toRad(center[0] - point.lat)
  const Δλ = toRad(center[1] - point.lng)

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  const distance = R * c

  return distance <= radiusMeters
}

/**
 * Check if a point is inside a polygon using ray casting algorithm
 */
export function isPointInPolygon(point: LatLng, polygon: Array<[number, number]>): boolean {
  let inside = false
  let j = polygon.length - 1

  for (let i = 0; i < polygon.length; j = i++) {
    const xi = polygon[i][1] // lng
    const yi = polygon[i][0] // lat
    const xj = polygon[j][1] // lng
    const yj = polygon[j][0] // lat

    const intersect = yi > point.lat !== yj > point.lat && point.lng < ((xj - xi) * (point.lat - yi)) / (yj - yi) + xi
    if (intersect) inside = !inside
  }

  return inside
}

/**
 * Check if a point breaches any geofence
 */
export function checkGeofenceBreach(point: LatLng, geofences: Geofence[]): Geofence | null {
  for (const geofence of geofences) {
    if (geofence.shape === "circle" && geofence.center && geofence.radiusMeters) {
      if (isPointInCircle(point, geofence.center, geofence.radiusMeters)) {
        return geofence
      }
    } else if (geofence.shape === "polygon" && geofence.points && geofence.points.length > 0) {
      if (isPointInPolygon(point, geofence.points)) {
        return geofence
      }
    }
  }
  return null
}

/**
 * Detect if there's a breach transition (not just a tick)
 * Returns true if the vehicle transitioned from outside to inside a geofence
 */
export function isBreachTransition(
  prevPoint: LatLng | null,
  currentPoint: LatLng,
  geofences: Geofence[]
): boolean {
  if (!prevPoint) return false

  const wasBreach = prevPoint ? checkGeofenceBreach(prevPoint, geofences) !== null : false
  const isBreach = checkGeofenceBreach(currentPoint, geofences) !== null

  // Transition: was not breaching, now is breaching
  return !wasBreach && isBreach
}
