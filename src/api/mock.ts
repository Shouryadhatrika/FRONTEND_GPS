import type {
  AppNotification,
  Geofence,
  HistoryResponse,
  ReportResponse,
  ReportRow,
  RoutePoint,
  StatusCount,
  Vehicle,
  VehicleStatus,
} from "@/types"
import { MAP_CENTER, POLICE_STATIONS, ZONES } from "@/utils/constants"

const STATUSES: VehicleStatus[] = ["Running", "Idle", "Stop", "NoSignal"]

const DRIVERS = [
  "Ramesh Kumar",
  "Suresh Reddy",
  "Mahesh Babu",
  "Venkat Rao",
  "Anil Goud",
  "Praveen Yadav",
  "Srinivas Naidu",
  "Kiran Kumar",
  "Naveen Reddy",
  "Sandeep Varma",
  "Rajesh Singh",
  "Mohan Das",
]

const STREETS = [
  "Tank Bund Road, Lower Tank Bund, Hyderabad",
  "Necklace Road, Khairatabad, Hyderabad",
  "Banjara Hills Road No 12, Banjara Hills, Hyderabad",
  "NH 65, Mehdipatnam, Hyderabad",
  "Inner Ring Road, LB Nagar, Hyderabad",
  "PV Narasimha Rao Expressway, Aramghar, Hyderabad",
  "Charminar Road, Ghansi Bazaar, Hyderabad",
  "Sardar Patel Road, Secunderabad, Hyderabad",
  "Rajiv Gandhi Airport Road, Shamshabad, Hyderabad",
  "Jubilee Hills Check Post, Road No 36, Hyderabad",
]

function seeded(seed: number) {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function pick<T>(rng: () => number, arr: T[]): T {
  return arr[Math.floor(rng() * arr.length)]
}

function jitter(rng: () => number, base: number, spread: number): number {
  return base + (rng() - 0.5) * spread
}

let cachedVehicles: Vehicle[] | null = null

export function mockVehicles(): Vehicle[] {
  if (cachedVehicles) return cachedVehicles
  const rng = seeded(424242)
  const vehicles: Vehicle[] = []
  const seriesLetters = ["TS09", "TS10", "TS07", "TS08", "TS11", "TS12"]
  for (let i = 0; i < 140; i++) {
    const ps = pick(rng, POLICE_STATIONS)
    const status = pick(rng, STATUSES)
    const series = pick(rng, seriesLetters)
    const num = String(1000 + Math.floor(rng() * 8999))
    const updatedMinsAgo = Math.floor(rng() * 240)
    const sinceHrsAgo = 1 + Math.floor(rng() * 10)
    vehicles.push({
      id: i + 1,
      vehicleNo: `${series} EA ${num}`,
      status,
      psId: ps.id,
      psName: ps.name,
      zoneId: ps.zoneId,
      driverName: pick(rng, DRIVERS),
      contactNumber: `9${Math.floor(100000000 + rng() * 899999999)}`,
      speed: status === "Running" ? Math.floor(20 + rng() * 60) : 0,
      latitude: jitter(rng, MAP_CENTER[0], 0.18),
      longitude: jitter(rng, MAP_CENTER[1], 0.22),
      location: pick(rng, STREETS),
      since: new Date(Date.now() - sinceHrsAgo * 3600_000).toISOString(),
      lastUpdated: new Date(Date.now() - updatedMinsAgo * 60_000).toISOString(),
    })
  }
  cachedVehicles = vehicles
  return vehicles
}

export function mockStatusCount(): StatusCount {
  const v = mockVehicles()
  const running = v.filter((x) => x.status === "Running").length
  const idle = v.filter((x) => x.status === "Idle").length
  const stop = v.filter((x) => x.status === "Stop").length
  const noSignal = v.filter((x) => x.status === "NoSignal").length
  return { running, idle, stop, noSignal, total: v.length }
}

export function mockByStatus(status: VehicleStatus): Vehicle[] {
  return mockVehicles().filter((v) => v.status === status)
}

/**
 * Build a realistic day of movement: alternating "drive" phases (sustained motion)
 * and "stop" phases (several consecutive stationary samples). Samples are 1 minute
 * apart, and every stop phase lasts long enough (>= 4 min) to clear the trip
 * segmenter's minimum-stop-duration threshold, so a day yields several distinct
 * trip legs rather than one continuous run.
 */
export function mockRoute(seed: number, points = 60): RoutePoint[] {
  const rng = seeded(seed * 7 + 13)
  const route: RoutePoint[] = []
  let lat = jitter(rng, MAP_CENTER[0], 0.05)
  let lng = jitter(rng, MAP_CENTER[1], 0.05)
  const start = Date.now() - points * 60_000
  let i = 0
  let moving = true // days start with the vehicle pulling out

  while (i < points) {
    if (moving) {
      // Drive phase: 6-14 samples at 15-65 km/h with drifting position.
      const len = Math.min(points - i, 6 + Math.floor(rng() * 9))
      for (let k = 0; k < len && i < points; k++, i++) {
        lat += (rng() - 0.45) * 0.006
        lng += (rng() - 0.45) * 0.006
        route.push({
          latitude: lat,
          longitude: lng,
          speed: Math.floor(15 + rng() * 50),
          timestamp: new Date(start + i * 60_000).toISOString(),
        })
      }
    } else {
      // Stop phase: 4-8 stationary samples (speed 0) at a fixed location.
      const len = Math.min(points - i, 4 + Math.floor(rng() * 5))
      for (let k = 0; k < len && i < points; k++, i++) {
        route.push({
          latitude: lat,
          longitude: lng,
          speed: 0,
          timestamp: new Date(start + i * 60_000).toISOString(),
        })
      }
    }
    moving = !moving
  }
  return route
}

export function mockHistory(vehicleId: number): HistoryResponse {
  const v = mockVehicles().find((x) => x.id === vehicleId) ?? mockVehicles()[0]
  const route = mockRoute(vehicleId, 80)
  return {
    summary: {
      vehicleNo: v.vehicleNo,
      startTime: route[0].timestamp,
      endTime: route[route.length - 1].timestamp,
      distance: `${(18 + (vehicleId % 10) * 2.4).toFixed(1)} km`,
      travelTime: "3h 42m",
      idleTime: "47m",
      stopTime: "1h 12m",
    },
    route,
  }
}

function buildReport(columns: string[], rowFactory: (rng: () => number, i: number) => ReportRow, count: number, seed: number): ReportResponse {
  const rng = seeded(seed)
  const rows: ReportRow[] = []
  for (let i = 0; i < count; i++) rows.push(rowFactory(rng, i))
  return { columns, rows }
}

export function mockReport(kind: string): ReportResponse {
  const rng = seeded(kind.length * 99 + 7)
  const vehNo = () => `TS09 EA ${String(1000 + Math.floor(rng() * 8999))}`
  const date = (i: number) => new Date(Date.now() - i * 86400_000).toLocaleDateString("en-IN")

  switch (kind) {
    case "performance":
      return buildReport(
        ["Vehicle No", "Date", "Distance (km)", "Avg Speed", "Max Speed", "Running Time", "Idle Time", "Stop Time", "Performance %"],
        (r, i) => ({
          "Vehicle No": vehNo(),
          Date: date(i),
          "Distance (km)": +(20 + r() * 120).toFixed(1),
          "Avg Speed": Math.floor(20 + r() * 30),
          "Max Speed": Math.floor(55 + r() * 45),
          "Running Time": `${Math.floor(2 + r() * 6)}h ${Math.floor(r() * 59)}m`,
          "Idle Time": `${Math.floor(r() * 90)}m`,
          "Stop Time": `${Math.floor(1 + r() * 4)}h`,
          "Performance %": Math.floor(60 + r() * 40),
        }),
        18,
        11,
      )
    case "month-summary":
      return buildReport(
        ["Vehicle No", "Day", "Total Distance (km)", "Running Hours", "Idle Hours", "Stoppages", "Alerts"],
        (r) => ({
          "Vehicle No": vehNo(),
          Day: Math.floor(1 + r() * 30),
          "Total Distance (km)": +(40 + r() * 200).toFixed(1),
          "Running Hours": +(2 + r() * 9).toFixed(1),
          "Idle Hours": +(r() * 3).toFixed(1),
          Stoppages: Math.floor(r() * 12),
          Alerts: Math.floor(r() * 5),
        }),
        30,
        21,
      )
    case "month-day-split":
      return buildReport(
        ["Vehicle No", "Date", "First Move", "Last Move", "Distance (km)", "Trips", "Max Speed"],
        (r, i) => ({
          "Vehicle No": vehNo(),
          Date: date(i),
          "First Move": "08:1" + Math.floor(r() * 9) + " AM",
          "Last Move": "09:3" + Math.floor(r() * 9) + " PM",
          "Distance (km)": +(30 + r() * 150).toFixed(1),
          Trips: Math.floor(2 + r() * 14),
          "Max Speed": Math.floor(60 + r() * 40),
        }),
        24,
        31,
      )
    case "day-summary":
      return buildReport(
        ["Vehicle No", "Hour", "Distance (km)", "Avg Speed", "Status", "Stoppages"],
        (r, i) => ({
          "Vehicle No": vehNo(),
          Hour: `${String(i).padStart(2, "0")}:00`,
          "Distance (km)": +(r() * 22).toFixed(1),
          "Avg Speed": Math.floor(r() * 50),
          Status: r() > 0.5 ? "Running" : r() > 0.25 ? "Idle" : "Stop",
          Stoppages: Math.floor(r() * 4),
        }),
        24,
        41,
      )
    case "day-hour-split":
      return buildReport(
        ["Vehicle No", "Hour Slot", "Distance (km)", "Running (min)", "Idle (min)", "Stop (min)"],
        (r, i) => ({
          "Vehicle No": vehNo(),
          "Hour Slot": `${String(i).padStart(2, "0")}:00 - ${String(i + 1).padStart(2, "0")}:00`,
          "Distance (km)": +(r() * 20).toFixed(1),
          "Running (min)": Math.floor(r() * 60),
          "Idle (min)": Math.floor(r() * 30),
          "Stop (min)": Math.floor(r() * 30),
        }),
        24,
        51,
      )
    case "speed":
      return buildReport(
        ["Vehicle No", "Date Time", "Location", "Speed (km/h)", "Threshold", "Over By"],
        (r, i) => {
          const speed = Math.floor(65 + r() * 55)
          return {
            "Vehicle No": vehNo(),
            "Date Time": new Date(Date.now() - i * 1800_000).toLocaleString("en-IN"),
            Location: pickStreet(r),
            "Speed (km/h)": speed,
            Threshold: 60,
            "Over By": speed - 60,
          }
        },
        20,
        61,
      )
    case "stoppage":
      return buildReport(
        ["Vehicle No", "Location", "From", "To", "Duration", "Address"],
        (r, i) => ({
          "Vehicle No": vehNo(),
          Location: pickStreet(r),
          From: new Date(Date.now() - i * 5400_000).toLocaleString("en-IN"),
          To: new Date(Date.now() - i * 5400_000 + 2400_000).toLocaleString("en-IN"),
          Duration: `${Math.floor(15 + r() * 120)} min`,
          Address: pickStreet(r),
        }),
        16,
        71,
      )
    case "idle":
      return buildReport(
        ["Vehicle No", "Location", "Start", "End", "Idle Duration", "Engine"],
        (r, i) => ({
          "Vehicle No": vehNo(),
          Location: pickStreet(r),
          Start: new Date(Date.now() - i * 4200_000).toLocaleString("en-IN"),
          End: new Date(Date.now() - i * 4200_000 + 900_000).toLocaleString("en-IN"),
          "Idle Duration": `${Math.floor(5 + r() * 40)} min`,
          Engine: "ON",
        }),
        15,
        81,
      )
    case "distance":
      return buildReport(
        ["Vehicle No", "Date", "Start Odometer", "End Odometer", "Distance (km)", "Running Time"],
        (r, i) => {
          const start = 45000 + i * 180
          const dist = +(30 + r() * 160).toFixed(1)
          return {
            "Vehicle No": vehNo(),
            Date: date(i),
            "Start Odometer": start,
            "End Odometer": +(start + dist).toFixed(1),
            "Distance (km)": dist,
            "Running Time": `${Math.floor(2 + r() * 8)}h ${Math.floor(r() * 59)}m`,
          }
        },
        20,
        91,
      )
    case "geofence":
      return buildReport(
        ["Vehicle No", "Geo-Fence", "Event", "Date Time", "Location"],
        (r, i) => ({
          "Vehicle No": vehNo(),
          "Geo-Fence": pick(r, ["Khairatabad PS", "Banjara Hills Zone", "Airport Perimeter", "Charminar Zone"]),
          Event: r() > 0.5 ? "ENTRY" : "EXIT",
          "Date Time": new Date(Date.now() - i * 3600_000).toLocaleString("en-IN"),
          Location: pickStreet(r),
        }),
        18,
        101,
      )
    case "movement-detail":
      return buildReport(
        ["Vehicle No", "Date Time", "Latitude", "Longitude", "Speed", "Direction", "Location"],
        (r, i) => ({
          "Vehicle No": vehNo(),
          "Date Time": new Date(Date.now() - i * 600_000).toLocaleString("en-IN"),
          Latitude: +(MAP_CENTER[0] + (r() - 0.5) * 0.1).toFixed(5),
          Longitude: +(MAP_CENTER[1] + (r() - 0.5) * 0.1).toFixed(5),
          Speed: Math.floor(r() * 70),
          Direction: pick(r, ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]),
          Location: pickStreet(r),
        }),
        30,
        111,
      )
    case "events":
      return buildReport(
        ["Vehicle No", "Event Type", "Date Time", "Location", "Details"],
        (r, i) => ({
          "Vehicle No": vehNo(),
          "Event Type": pick(r, ["Ignition ON", "Ignition OFF", "Harsh Braking", "Over Speed", "Geo-Fence", "Panic"]),
          "Date Time": new Date(Date.now() - i * 1500_000).toLocaleString("en-IN"),
          Location: pickStreet(r),
          Details: pick(r, ["Normal", "Warning", "Critical", "Acknowledged"]),
        }),
        22,
        121,
      )
    default:
      return { columns: ["Info"], rows: [{ Info: "No data available" }] }
  }
}

const STREET_LIST = [
  "Tank Bund Road, Khairatabad",
  "Banjara Hills Road No 12",
  "NH 65, Mehdipatnam",
  "Inner Ring Road, LB Nagar",
  "Charminar Road, Ghansi Bazaar",
  "Sardar Patel Road, Secunderabad",
]

function pickStreet(r: () => number): string {
  return STREET_LIST[Math.floor(r() * STREET_LIST.length)]
}

export function mockNotifications(): AppNotification[] {
  const rng = seeded(99999)
  const notifications: AppNotification[] = []
  const types: Array<import("@/types").NotificationType> = ["GeofenceBreach", "IgnitionOn", "IgnitionOff", "NoSignal", "Overspeed"]
  const vehicles = mockVehicles()
  
  const messages: Record<import("@/types").NotificationType, (veh: string) => string> = {
    GeofenceBreach: (veh) => `${veh} breached Geofence boundary`,
    IgnitionOn: (veh) => `${veh} ignition turned ON`,
    IgnitionOff: (veh) => `${veh} ignition turned OFF`,
    NoSignal: (veh) => `${veh} has lost GPS signal`,
    Overspeed: (veh) => `${veh} exceeded speed limit (78 km/h)`,
  }

  for (let i = 0; i < 12; i++) {
    const type = pick(rng, types)
    const vehicle = pick(rng, vehicles)
    const minsAgo = Math.floor(rng() * 240)
    notifications.push({
      id: i + 1,
      type,
      vehicleNo: vehicle.vehicleNo,
      message: messages[type](vehicle.vehicleNo),
      timestamp: new Date(Date.now() - minsAgo * 60_000).toISOString(),
      read: i > 3,
    })
  }

  return notifications.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
}

export function mockGeofences(): Geofence[] {
  const rng = seeded(12345)
  const geofences: Geofence[] = []

  // Circle geofences around a few zones
  const circleZones = [1, 3, 4, 7, 8]
  circleZones.forEach((zoneId, i) => {
    geofences.push({
      id: i + 1,
      name: `${pick(rng, ZONES.filter((z) => z.id === zoneId)).name} Boundary`,
      zoneId,
      shape: "circle",
      center: [
        jitter(rng, MAP_CENTER[0], 0.05),
        jitter(rng, MAP_CENTER[1], 0.06),
      ],
      radiusMeters: 2500 + Math.floor(rng() * 2000),
    })
  })

  // Polygon geofence (simple square around Charminar area)
  geofences.push({
    id: geofences.length + 1,
    name: "Charminar Heritage Zone",
    zoneId: 7,
    shape: "polygon",
    points: [
      [17.36, 78.47],
      [17.36, 78.49],
      [17.375, 78.49],
      [17.375, 78.47],
    ],
  })

  return geofences
}
