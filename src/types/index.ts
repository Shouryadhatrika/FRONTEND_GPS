export type Role = "SuperAdmin" | "DCP" | "ACP" | "PS"

export interface User {
  id: number
  username: string
  name: string
  role: Role
  email?: string
  dcpZoneId?: number
  zoneId?: number
  psId?: number
}

export interface AuthResponse {
  token: string
  user: User
}

export type VehicleStatus = "Running" | "Idle" | "Stop" | "NoSignal"

export type VehTypeParam = "RunVeh" | "IdleVeh" | "StopVeh" | "NosignalVeh"

export interface StatusCount {
  running: number
  idle: number
  stop: number
  noSignal: number
  total: number
}

export interface Vehicle {
  id: number
  vehicleNo: string
  status: VehicleStatus
  psId: number
  psName: string
  zoneId: number
  driverName: string
  contactNumber: string
  speed: number
  latitude: number
  longitude: number
  location: string
  since: string
  lastUpdated: string
}

export interface RoutePoint {
  latitude: number
  longitude: number
  speed: number
  timestamp: string
}

export interface HistorySummary {
  vehicleNo: string
  startTime: string
  endTime: string
  distance: string
  travelTime: string
  idleTime: string
  stopTime: string
}

export interface HistoryResponse {
  summary: HistorySummary
  route: RoutePoint[]
}

export interface DcpZone {
  id: number
  name: string
}

export interface Zone {
  id: number
  name: string
  dcpZoneId?: number
}

export interface PoliceStation {
  id: number
  name: string
  zoneId: number
}

export type ReportRow = Record<string, string | number>

export interface ReportResponse {
  columns: string[]
  rows: ReportRow[]
}

export interface QuickViewFilter {
  zoneId: number | ""
  psId: number | ""
  status: VehicleStatus | "All"
}

export type NotificationType = "GeofenceBreach" | "IgnitionOn" | "IgnitionOff" | "NoSignal" | "Overspeed"

export interface AppNotification {
  id: number
  type: NotificationType
  vehicleNo: string
  message: string
  timestamp: string
  read: boolean
}

export type GeofenceShape = "circle" | "polygon"

export interface Geofence {
  id: number
  name: string
  zoneId: number
  shape: GeofenceShape
  center?: [number, number]
  radiusMeters?: number
  points?: Array<[number, number]>
}
