import type { User, Zone, PoliceStation } from "@/types"
import { ZONES, POLICE_STATIONS } from "./constants"

/** Zones visible to this user. SuperAdmin sees all; DCP sees their zones; ACP/PS see their one zone. */
export function getScopedZones(user: User | null): Zone[] {
  if (!user || user.role === "SuperAdmin") return ZONES
  if (user.role === "DCP") return ZONES.filter((z) => z.dcpZoneId === user.dcpZoneId)
  if (user.role === "ACP" || user.role === "PS") return ZONES.filter((z) => z.id === user.zoneId)
  return ZONES
}

/** Stations visible to this user, optionally narrowed further by a selected zoneId. */
export function getScopedStations(user: User | null, zoneId?: number | ""): PoliceStation[] {
  let base = POLICE_STATIONS
  if (user && user.role === "PS") {
    base = POLICE_STATIONS.filter((p) => p.id === user.psId)
  } else if (user && (user.role === "ACP" || user.role === "DCP")) {
    const allowedZoneIds = new Set(getScopedZones(user).map((z) => z.id))
    base = POLICE_STATIONS.filter((p) => allowedZoneIds.has(p.zoneId))
  }
  return zoneId ? base.filter((p) => p.zoneId === Number(zoneId)) : base
}

/** True if a non-SuperAdmin user's scope is a single fixed zone/station (dropdown should be locked). */
export function isScopeLocked(user: User | null): boolean {
  return !!user && (user.role === "ACP" || user.role === "PS")
}
