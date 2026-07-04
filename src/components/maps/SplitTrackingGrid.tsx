import { useMemo } from "react"
import { Polyline } from "react-leaflet"
import { X } from "lucide-react"
import type { Vehicle } from "@/types"
import { mockRoute } from "@/api/mock"
import { ROUTE_COLORS, STATUS_COLORS } from "@/utils/constants"
import { getBreachCount } from "@/utils/geofenceBreachLog"
import { cn } from "@/utils/helpers"
import LiveMap from "./LiveMap"
import VehicleMarker from "./VehicleMarker"
import StatusBadge from "@/components/common/StatusBadge"

interface Props {
  vehicles: Vehicle[]
  onRemove: (id: number) => void
}

export default function SplitTrackingGrid({ vehicles, onRemove }: Props) {
  const count = vehicles.length
  const gridClass =
    count === 1
      ? "grid-cols-1"
      : count === 2
        ? "grid-cols-2"
        : count === 3
          ? "grid-cols-2 [&>:nth-child(3)]:col-span-2 lg:[&>:nth-child(3)]:col-span-1 lg:grid-cols-3"
          : "grid-cols-2 lg:grid-cols-2"

  // Compute routes for each vehicle
  const routes = useMemo(() => {
    return vehicles.map((v, i) => {
      const route = mockRoute(v.id, 50)
      return {
        id: v.id,
        color: ROUTE_COLORS[i % ROUTE_COLORS.length],
        points: route.map((p) => [p.latitude, p.longitude] as [number, number]),
      }
    })
  }, [vehicles])

  return (
    <div className={cn("grid gap-2 h-full", gridClass)}>
      {vehicles.map((vehicle, idx) => {
        const route = routes[idx]
        const mapPoints = route.points
        const center: [number, number] = [vehicle.latitude, vehicle.longitude]

        return (
          <div
            key={vehicle.id}
            className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-[0_1px_2px_rgb(0_0_0_/_0.04),0_1px_3px_rgb(0_0_0_/_0.06)] dark:shadow-[0_1px_2px_rgb(0_0_0_/_0.08)]"
          >
            {/* Map */}
            <div className="h-full w-full">
              <LiveMap points={mapPoints} center={center} zoom={14}>
                <VehicleMarker vehicle={vehicle} />
                <Polyline positions={route.points} pathOptions={{ color: route.color, weight: 4, opacity: 0.85 }} />
              </LiveMap>
            </div>

            {/* Vehicle Information Overlay Card */}
            <div className="absolute top-2 left-2 right-2 bg-white dark:bg-[#0f1a28] rounded-xl border border-slate-200 dark:border-slate-700 shadow-lg p-3 max-w-xs">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {vehicle.vehicleNo}
                    </h3>
                    <button
                      onClick={() => onRemove(vehicle.id)}
                      className="flex h-6 w-6 items-center justify-center rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 transition-colors flex-shrink-0"
                      aria-label="Remove from grid"
                    >
                      <X size={14} className="text-slate-600 dark:text-slate-300" />
                    </button>
                  </div>

                  <div className="space-y-1.5 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Station:</span>
                      <span className="font-medium text-slate-900 dark:text-white truncate">{vehicle.psName}</span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Contact:</span>
                      <span className="font-medium text-slate-900 dark:text-white">{vehicle.contactNumber}</span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 dark:text-slate-400">Status:</span>
                      <StatusBadge status={vehicle.status} />
                    </div>

                    {getBreachCount(vehicle.id) > 0 && (
                      <div className="flex justify-between items-center pt-1 border-t border-slate-100 dark:border-slate-600 mt-1.5">
                        <span className="text-slate-500 dark:text-slate-400">Breaches:</span>
                        <span
                          className="font-semibold text-xs px-2 py-1 rounded"
                          style={{
                            backgroundColor: `${STATUS_COLORS.Stop}15`,
                            color: STATUS_COLORS.Stop,
                          }}
                        >
                          {getBreachCount(vehicle.id)}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Speed:</span>
                      <span className="font-medium text-slate-900 dark:text-white">{vehicle.speed} km/h</span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Location:</span>
                      <span className="font-medium text-slate-900 dark:text-white truncate text-right">
                        {vehicle.location.split(",")[0]}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Coordinates:</span>
                      <span className="font-medium text-slate-900 dark:text-white text-[10px]">
                        {vehicle.latitude.toFixed(4)}, {vehicle.longitude.toFixed(4)}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Updated:</span>
                      <span className="font-medium text-slate-900 dark:text-white">{new Date(vehicle.lastUpdated).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
