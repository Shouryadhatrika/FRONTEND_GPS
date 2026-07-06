import { useEffect, useMemo, useState } from "react"
import { RefreshCw } from "lucide-react"
import type { Geofence, RoutePoint, Vehicle } from "@/types"
import { getLive } from "@/api/live"
import { getGeofences } from "@/api/geofence"
import { mockRoute } from "@/api/mock"
import { POLICE_STATIONS, ROUTE_COLORS, STATUS_COLORS, ZONES } from "@/utils/constants"
import { cn, formatTime, psForZone } from "@/utils/helpers"
import LoadingSpinner from "@/components/common/LoadingSpinner"
import LiveMap from "./LiveMap"
import VehicleMarker from "./VehicleMarker"
import GoogleMapsPolyline from "./GoogleMapsPolyline"
import SplitTrackingGrid from "./SplitTrackingGrid"
import GeofenceLayer from "./GeofenceLayer"

interface Props {
  mode: "status" | "tracking"
}

const MAX_TRACKING = 4

/** Keeps only [lat, lng] tuples with finite numeric coordinates. */
function isValidPoint(p: [number, number]): boolean {
  return Number.isFinite(p[0]) && Number.isFinite(p[1])
}

export default function TrackingView({ mode }: Props) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [zoneId, setZoneId] = useState<number | "">("")
  const [psId, setPsId] = useState<number | "">("")
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [geofences, setGeofences] = useState<Geofence[]>([])
  const [showGeofences, setShowGeofences] = useState(false)

  const load = () => {
    setLoading(true)
    getLive({ selectedZone: zoneId, action: psId ? "ps" : "Zone" })
      .then((data) => {
        const filtered = data.filter((v) => {
          if (zoneId && v.zoneId !== zoneId) return false
          if (psId && v.psId !== psId) return false
          return true
        })
        setVehicles(filtered)
        setSelected((prev) => {
          const next = new Set<number>()
          filtered.forEach((v) => {
            if (prev.has(v.id)) next.add(v.id)
          })
          // Auto-select on first load (status mode) for a useful default.
          if (next.size === 0 && mode === "status") {
            filtered.slice(0, 20).forEach((v) => next.add(v.id))
          }
          return next
        })
      })
      .finally(() => setLoading(false))
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, [])

  // Load geofences
  useEffect(() => {
    getGeofences().then(setGeofences)
  }, [])

  const limitReached = mode === "tracking" && selected.size >= MAX_TRACKING

  const toggle = (id: number) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        if (mode === "tracking" && next.size >= MAX_TRACKING) return prev
        next.add(id)
      }
      return next
    })
  }

  const allSelected = vehicles.length > 0 && vehicles.every((v) => selected.has(v.id))
  const toggleAll = () => {
    if (mode === "tracking") return
    setSelected(() => (allSelected ? new Set() : new Set(vehicles.map((v) => v.id))))
  }

  const selectedVehicles = useMemo(() => vehicles.filter((v) => selected.has(v.id)), [vehicles, selected])

  // Build a colored route per selected vehicle (tracking mode only).
  const routes = useMemo(() => {
    if (mode !== "tracking") return [] as Array<{ id: number; color: string; points: Array<[number, number]> }>
    return selectedVehicles.map((v, i) => {
      const route: RoutePoint[] = mockRoute(v.id, 50)
      return {
        id: v.id,
        color: ROUTE_COLORS[i % ROUTE_COLORS.length],
        points: route.map((p) => [p.latitude, p.longitude] as [number, number]),
      }
    })
  }, [mode, selectedVehicles])

  // Only ever pass valid, finite coordinates down to the map layer —
  // vehicles without a GPS fix yet (null/undefined/NaN lat/lng) are skipped.
  const mapPoints = useMemo<Array<[number, number]>>(() => {
    if (mode === "tracking") {
      return routes.flatMap((r) => r.points).filter(isValidPoint)
    }
    return selectedVehicles
      .map((v) => [v.latitude, v.longitude] as [number, number])
      .filter(isValidPoint)
  }, [mode, routes, selectedVehicles])

  // For tracking mode with selections, switch to grid; otherwise use single map
  const useGrid = mode === "tracking" && selectedVehicles.length > 0

  const removeFromGrid = (vehicleId: number) => {
    setSelected((prev) => {
      const next = new Set(prev)
      next.delete(vehicleId)
      return next
    })
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col lg:flex-row">
      {/* Left panel */}
      <div className="flex w-full shrink-0 flex-col border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0f1a28] lg:h-full lg:w-[280px] lg:border-b-0 lg:border-r">
        <div className="border-b border-slate-200 p-3 dark:border-slate-800">
          <img src="/images/tstraffic_horizantal.png" alt="TS Traffic Police" className="mb-3 max-h-9 w-auto" />
          <div className="space-y-2">
            <select
              value={zoneId === "" ? "" : String(zoneId)}
              onChange={(e) => {
                setZoneId(e.target.value === "" ? "" : Number(e.target.value))
                setPsId("")
              }}
              className="w-full rounded-full border border-slate-300 bg-white px-3 py-2 text-[13px] outline-none focus:border-[#29abe2] dark:border-slate-700 dark:bg-[#0d1623] dark:text-white"
            >
              <option value="">All Zones</option>
              {ZONES.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name}
                </option>
              ))}
            </select>
            <select
              value={psId === "" ? "" : String(psId)}
              onChange={(e) => setPsId(e.target.value === "" ? "" : Number(e.target.value))}
              className="w-full rounded-full border border-slate-300 bg-white px-3 py-2 text-[13px] outline-none focus:border-[#29abe2] dark:border-slate-700 dark:bg-[#0d1623] dark:text-white"
            >
              <option value="">All Police Stations</option>
              {(zoneId ? psForZone(zoneId) : POLICE_STATIONS).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {mode === "tracking" && (
          <>
            <div className="bg-[#29abe2]/10 px-3 py-2 text-[11px] font-medium text-[#1d8ec0] dark:text-[#29abe2]">
              Selected {selected.size}/{MAX_TRACKING} — each vehicle shows a colored route.
            </div>
            {geofences.length > 0 && (
              <label className="flex items-center gap-2 border-b border-slate-200 px-3 py-2 text-[12px] font-semibold text-slate-600 dark:border-slate-800 dark:text-slate-300 cursor-pointer hover:bg-slate-50 dark:hover:bg-white/[0.03]">
                <input
                  type="checkbox"
                  checked={showGeofences}
                  onChange={(e) => {
                    setShowGeofences(e.target.checked)
                    if (e.target.checked) {
                      localStorage.setItem("showGeofences", "true")
                    } else {
                      localStorage.removeItem("showGeofences")
                    }
                  }}
                  className="h-4 w-4 rounded border-slate-300 text-[#2563eb] focus:ring-[#2563eb]"
                />
                Show Geofences ({geofences.length})
              </label>
            )}
          </>
        )}

        {mode === "status" && vehicles.length > 0 && (
          <label className="flex items-center gap-2 border-b border-slate-200 px-3 py-2 text-[12px] font-semibold text-slate-600 dark:border-slate-800 dark:text-slate-300">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={toggleAll}
              className="h-4 w-4 rounded border-slate-300 text-[#29abe2] focus:ring-[#29abe2]"
            />
            Select All ({vehicles.length})
          </label>
        )}

        <div className="min-h-[160px] flex-1 overflow-y-auto lg:max-h-none">
          {loading ? (
            <LoadingSpinner label="Loading..." fullHeight />
          ) : vehicles.length === 0 ? (
            <p className="py-10 text-center text-[12px] text-slate-400">No vehicles found.</p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {vehicles.map((v, idx) => {
                const checked = selected.has(v.id)
                const disabled = !checked && limitReached
                const routeColor =
                  mode === "tracking" && checked
                    ? ROUTE_COLORS[selectedVehicles.findIndex((s) => s.id === v.id) % ROUTE_COLORS.length]
                    : undefined
                return (
                  <li key={v.id}>
                    <label
                      className={cn(
                        "flex cursor-pointer items-center gap-2.5 px-3 py-2.5 transition hover:bg-slate-50 dark:hover:bg-white/[0.03]",
                        disabled && "cursor-not-allowed opacity-40",
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={disabled}
                        onChange={() => toggle(v.id)}
                        className="h-4 w-4 rounded border-slate-300 text-[#29abe2] focus:ring-[#29abe2]"
                      />
                      <span
                        className="h-3 w-3 shrink-0 rounded-full border-2 border-white shadow"
                        style={{ backgroundColor: routeColor ?? STATUS_COLORS[v.status] }}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-semibold text-slate-800 dark:text-slate-100">
                          {v.vehicleNo}
                        </span>
                        <span className="block truncate text-[11px] text-slate-400">
                          {v.psName} · {formatTime(v.lastUpdated)}
                        </span>
                      </span>
                      <span className="text-[11px] font-medium text-slate-400">{idx + 1}</span>
                    </label>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="border-t border-slate-200 p-3 dark:border-slate-800">
          <button
            onClick={load}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#29abe2] py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#1d8ec0] disabled:opacity-60"
          >
            <RefreshCw size={16} className={cn(loading && "animate-spin")} />
            Search / Refresh
          </button>
        </div>
      </div>

      {/* Right map or grid */}
      <div className="relative min-h-[300px] flex-1 p-3">
        {useGrid ? (
          <SplitTrackingGrid vehicles={selectedVehicles} onRemove={removeFromGrid} />
        ) : (
          <LiveMap points={mapPoints}>
            {selectedVehicles.map((v) => (
              <VehicleMarker key={v.id} vehicle={v} />
            ))}
            {routes.map((r) => (
              <GoogleMapsPolyline key={r.id} points={r.points} color={r.color} weight={4} opacity={0.85} />
            ))}
            {showGeofences && <GeofenceLayer geofences={geofences} />}
          </LiveMap>
        )}
      </div>
    </div>
  )
}