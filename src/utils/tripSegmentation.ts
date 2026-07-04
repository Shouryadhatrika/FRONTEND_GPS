import type { RoutePoint } from "@/types"

/**
 * Speed (km/h) at or below which a route sample is considered "stopped".
 * Reasonable default for mock data — tune against real device data later.
 */
export const STOP_SPEED_THRESHOLD = 2

/**
 * Minimum duration (ms) a low-speed run must persist to count as a real stop.
 * ~2 minutes avoids treating a red light as a stop.
 */
export const MIN_STOP_DURATION_MS = 2 * 60 * 1000

export interface TripLeg {
  id: string
  startTime: string
  stopTime: string
  startLocation: { address: string; latitude: number; longitude: number }
  stopLocation: { address: string; latitude: number; longitude: number }
}

/** Fixed pool of placeholder addresses — real reverse-geocoding is wired up later. */
const ADDRESS_POOL = [
  "Near Charminar, Hyderabad",
  "Near Golconda Fort, Hyderabad",
  "Abids, Hyderabad",
  "Banjara Hills, Hyderabad",
  "Jubilee Hills, Hyderabad",
  "Secunderabad, Hyderabad",
  "Gachibowli, Hyderabad",
  "Hitech City, Hyderabad",
  "Begumpet, Hyderabad",
  "Kukatpally, Hyderabad",
]

/**
 * Deterministically map a coordinate to one of the placeholder addresses so the
 * same location always resolves to the same label. Real reverse-geocoding later.
 */
export function resolvePlaceholderAddress(lat: number, lng: number): string {
  const seed = Math.abs(Math.round(lat * 1000) + Math.round(lng * 1000))
  return ADDRESS_POOL[seed % ADDRESS_POOL.length]
}

interface StopEvent {
  startIdx: number
  endIdx: number
  /** representative boundary index (midpoint of the stop) */
  midIdx: number
}

/** Group consecutive stopped points that persist for at least MIN_STOP_DURATION_MS. */
function detectStopEvents(route: RoutePoint[]): StopEvent[] {
  const events: StopEvent[] = []
  let runStart: number | null = null

  const flush = (endIdx: number) => {
    if (runStart === null) return
    const startTs = new Date(route[runStart].timestamp).getTime()
    const endTs = new Date(route[endIdx].timestamp).getTime()
    if (endTs - startTs >= MIN_STOP_DURATION_MS) {
      events.push({
        startIdx: runStart,
        endIdx,
        midIdx: Math.floor((runStart + endIdx) / 2),
      })
    }
    runStart = null
  }

  for (let i = 0; i < route.length; i++) {
    const stopped = route[i].speed <= STOP_SPEED_THRESHOLD
    if (stopped) {
      if (runStart === null) runStart = i
    } else {
      flush(i - 1)
    }
  }
  flush(route.length - 1)

  return events
}

/**
 * Derive movement trip legs from route data. A leg is the moving segment between
 * two consecutive stop boundaries (plus route-start→first-stop and
 * last-stop→route-end where applicable). Returns [] when there is no usable route.
 */
export function segmentTrips(route: RoutePoint[] | undefined | null): TripLeg[] {
  if (!route || route.length < 2) return []

  const stops = detectStopEvents(route)

  // Boundary indices: route start, each stop midpoint, route end.
  const boundaries: number[] = [0, ...stops.map((s) => s.midIdx), route.length - 1]
  // De-duplicate and sort in case a stop sits at the very start/end.
  const uniqueBoundaries = Array.from(new Set(boundaries)).sort((a, b) => a - b)

  const legs: TripLeg[] = []
  for (let i = 0; i < uniqueBoundaries.length - 1; i++) {
    const startIdx = uniqueBoundaries[i]
    const stopIdx = uniqueBoundaries[i + 1]
    if (stopIdx <= startIdx) continue

    const startPt = route[startIdx]
    const stopPt = route[stopIdx]

    legs.push({
      id: `leg-${startIdx}-${stopIdx}`,
      startTime: startPt.timestamp,
      stopTime: stopPt.timestamp,
      startLocation: {
        address: resolvePlaceholderAddress(startPt.latitude, startPt.longitude),
        latitude: startPt.latitude,
        longitude: startPt.longitude,
      },
      stopLocation: {
        address: resolvePlaceholderAddress(stopPt.latitude, stopPt.longitude),
        latitude: stopPt.latitude,
        longitude: stopPt.longitude,
      },
    })
  }

  return legs
}

/** Format the duration between two ISO timestamps as "Xh Ym". */
export function formatLegDuration(startTime: string, stopTime: string): string {
  const ms = new Date(stopTime).getTime() - new Date(startTime).getTime()
  if (Number.isNaN(ms) || ms < 0) return "-"
  const totalMinutes = Math.round(ms / 60000)
  const h = Math.floor(totalMinutes / 60)
  const m = totalMinutes % 60
  return `${h}h ${m}m`
}
