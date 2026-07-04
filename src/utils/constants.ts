import type { DcpZone, PoliceStation, VehicleStatus, Zone } from "@/types"

export const API_BASE = (import.meta.env.VITE_API_BASE as string) || "http://localhost:5204/api"
export const SIGNALR_HUB = (import.meta.env.VITE_SIGNALR_HUB as string) || "http://localhost:5204/trackinghub"

export const TOKEN_KEY = "jwt_token"
export const USER_KEY = "jwt_user"
export const THEME_KEY = "theme"

export const MAP_CENTER: [number, number] = [17.385, 78.4867]
export const MAP_DEFAULT_ZOOM = 11

export const DCP_ZONES: DcpZone[] = [
  { id: 1, name: "DCP Traffic-I" },
  { id: 2, name: "DCP Traffic-II" },
  { id: 3, name: "DCP Traffic-III" },
]

export const ZONES: Zone[] = [
  { id: 1, name: "ACP Traffic Khairatabad Zone", dcpZoneId: 1 },
  { id: 2, name: "ACP Traffic Secunderabad Zone", dcpZoneId: 1 },
  { id: 3, name: "ACP Traffic Jubilee Hills Zone", dcpZoneId: 2 },
  { id: 4, name: "ACP Traffic Golkonda Zone", dcpZoneId: 2 },
  { id: 5, name: "ACP Traffic Rajendranagar Zone", dcpZoneId: 3 },
  { id: 6, name: "ACP Traffic Chandrayangutta Zone", dcpZoneId: 3 },
  { id: 7, name: "ACP Traffic Charminar zone (South Zone)", dcpZoneId: 3 },
  { id: 8, name: "ACP Traffic Shamshabad Zone", dcpZoneId: 3 },
]

export const POLICE_STATIONS: PoliceStation[] = [
  { id: 2, name: "Mahankali", zoneId: 2 },
  { id: 7, name: "SR Nagar", zoneId: 3 },
  { id: 8, name: "Jubilee Hills", zoneId: 3 },
  { id: 9, name: "Banjarah Hills", zoneId: 3 },
  { id: 10, name: "Punjagutta", zoneId: 1 },
  { id: 11, name: "Saifabad", zoneId: 1 },
  { id: 12, name: "Chikkadpally", zoneId: 2 },
  { id: 13, name: "Abids", zoneId: 1 },
  { id: 16, name: "Kachiguda", zoneId: 2 },
  { id: 18, name: "Sultanbazar", zoneId: 1 },
  { id: 20, name: "Chilkalguda", zoneId: 2 },
  { id: 21, name: "Tolichowki", zoneId: 4 },
  { id: 22, name: "Asif Nagar", zoneId: 4 },
  { id: 23, name: "Goshamahal", zoneId: 4 },
  { id: 25, name: "Mirchowk", zoneId: 7 },
  { id: 26, name: "Falaknuma", zoneId: 5 },
  { id: 27, name: "Charminar", zoneId: 7 },
  { id: 29, name: "Malakpet", zoneId: 6 },
  { id: 30, name: "Santosh Nagar", zoneId: 6 },
  { id: 31, name: "Chandrayangutta", zoneId: 6 },
  { id: 32, name: "OU City", zoneId: 2 },
  { id: 33, name: "Saidabad", zoneId: 6 },
  { id: 34, name: "Gandhi Nagar", zoneId: 2 },
  { id: 35, name: "Kulsumpura", zoneId: 4 },
  { id: 36, name: "Rajender Nagar", zoneId: 5 },
  { id: 37, name: "Chatrinaka Nagar", zoneId: 7 },
  { id: 38, name: "RGI Airport", zoneId: 8 },
]

export const STATUS_COLORS: Record<VehicleStatus, string> = {
  Running: "#22c55e",
  Idle: "#f59e0b",
  Stop: "#ef4444",
  NoSignal: "#6b7280",
}

export const STATUS_LABELS: Record<VehicleStatus, string> = {
  Running: "Running",
  Idle: "Idle",
  Stop: "Stop",
  NoSignal: "No Signal",
}

export const ROUTE_COLORS = ["#29abe2", "#22c55e", "#f59e0b", "#ef4444"]

export const STATUS_TO_VEHTYPE: Record<VehicleStatus, "RunVeh" | "IdleVeh" | "StopVeh" | "NosignalVeh"> = {
  Running: "RunVeh",
  Idle: "IdleVeh",
  Stop: "StopVeh",
  NoSignal: "NosignalVeh",
}
