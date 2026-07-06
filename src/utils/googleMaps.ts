import type { VehicleStatus } from "@/types"
import { STATUS_COLORS } from "./constants"

export function toLatLngLiteral(point: [number, number]): google.maps.LatLngLiteral {
  return { lat: point[0], lng: point[1] }
}

export function isValidLatLng(point: [number, number] | null | undefined): point is [number, number] {
  return (
    Array.isArray(point) &&
    typeof point[0] === "number" &&
    typeof point[1] === "number" &&
    Number.isFinite(point[0]) &&
    Number.isFinite(point[1])
  )
}

export function statusMarkerColor(status: VehicleStatus): string {
  return STATUS_COLORS[status]
}