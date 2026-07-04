import type { VehicleStatus } from "@/types"
import { POLICE_STATIONS, ZONES } from "./constants"

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ")
}

export function formatDateTime(value: string | Date | undefined | null): string {
  if (!value) return "-"
  const d = typeof value === "string" ? new Date(value) : value
  if (Number.isNaN(d.getTime())) return String(value)
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })
}

export function formatTime(value: string | Date | undefined | null): string {
  if (!value) return "-"
  const d = typeof value === "string" ? new Date(value) : value
  if (Number.isNaN(d.getTime())) return String(value)
  return d.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  })
}

/** Keep only the last 3 comma-separated parts of an address and drop "Hyderabad". */
export function shortAddress(address: string | undefined | null): string {
  if (!address) return "-"
  const parts = address
    .split(",")
    .map((p) => p.trim())
    .filter((p) => p && !/hyderabad/i.test(p))
  return parts.slice(-3).join(", ")
}

/** Derive a vehicle status from a legacy status image filename. */
export function statusFromImage(image: string | undefined | null): VehicleStatus {
  if (!image) return "NoSignal"
  const lower = image.toLowerCase()
  if (lower.includes("run") || lower.includes("green")) return "Running"
  if (lower.includes("idle") || lower.includes("amber") || lower.includes("yellow")) return "Idle"
  if (lower.includes("stop") || lower.includes("red")) return "Stop"
  return "NoSignal"
}

export function zoneName(zoneId: number): string {
  return ZONES.find((z) => z.id === zoneId)?.name ?? "-"
}

export function psName(psId: number): string {
  return POLICE_STATIONS.find((p) => p.id === psId)?.name ?? "-"
}

export function psForZone(zoneId: number | "" | undefined) {
  if (!zoneId) return POLICE_STATIONS
  return POLICE_STATIONS.filter((p) => p.zoneId === zoneId)
}

/** Haversine distance in km between two lat/lng points. */
export function haversineKm(a: [number, number], b: [number, number]): number {
  const R = 6371
  const dLat = ((b[0] - a[0]) * Math.PI) / 180
  const dLng = ((b[1] - a[1]) * Math.PI) / 180
  const lat1 = (a[0] * Math.PI) / 180
  const lat2 = (b[0] * Math.PI) / 180
  const h = Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2)
  return 2 * R * Math.asin(Math.sqrt(h))
}

export function humanizeKey(key: string): string {
  return key
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

export function classForStatus(status: VehicleStatus): string {
  switch (status) {
    case "Running":
      return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
    case "Idle":
      return "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400"
    case "Stop":
      return "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400"
    default:
      return "bg-gray-200 text-gray-600 dark:bg-gray-500/15 dark:text-gray-400"
  }
}
