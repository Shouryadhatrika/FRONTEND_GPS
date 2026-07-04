import { useEffect, useRef } from "react"
import type { Geofence, Vehicle } from "@/types"
import { isBreachTransition, checkGeofenceBreach } from "@/utils/geofenceDetection"
import { incrementBreachCount, getBreachLog } from "@/utils/geofenceBreachLog"

interface VehiclePosition {
  vehicleId: number
  lat: number
  lng: number
}

/**
 * Hook to track geofence breaches for vehicles
 * Detects transitions (not just ticks) and increments breach count
 * Call this whenever vehicle positions or geofences change
 */
export function useGeofenceBreaches(vehicles: Vehicle[], geofences: Geofence[]) {
  const prevPositionsRef = useRef<Map<number, { lat: number; lng: number }>>(new Map())

  useEffect(() => {
    const prevPositions = prevPositionsRef.current

    vehicles.forEach((vehicle) => {
      const currentPos = { lat: vehicle.latitude, lng: vehicle.longitude }
      const prevPos = prevPositions.get(vehicle.id) || null

      // Check if this is a breach transition (was outside, now inside)
      if (isBreachTransition(prevPos, currentPos, geofences)) {
        incrementBreachCount(vehicle.id)
      }

      // Update previous position for next check
      prevPositions.set(vehicle.id, currentPos)
    })
  }, [vehicles, geofences])

  return { getBreachCount: (vehicleId: number) => getBreachLog()[vehicleId]?.count ?? 0 }
}
