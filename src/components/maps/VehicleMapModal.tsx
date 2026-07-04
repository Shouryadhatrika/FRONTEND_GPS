import { X } from "lucide-react"
import type { Vehicle } from "@/types"
import { STATUS_COLORS, STATUS_LABELS } from "@/utils/constants"
import { getBreachCount } from "@/utils/geofenceBreachLog"
import { formatDateTime, shortAddress } from "@/utils/helpers"
import LiveMap from "./LiveMap"
import VehicleMarker from "./VehicleMarker"

interface Props {
  vehicle: Vehicle
  onClose: () => void
}

export default function VehicleMapModal({ vehicle, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="animate-fade-in flex h-[85vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl dark:bg-[#0f1a28]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-[15px] font-bold text-slate-900 dark:text-white">{vehicle.vehicleNo}</h3>
              {getBreachCount(vehicle.id) > 0 && (
                <span
                  className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                  style={{
                    backgroundColor: `${STATUS_COLORS.Stop}15`,
                    color: STATUS_COLORS.Stop,
                  }}
                >
                  Breaches: {getBreachCount(vehicle.id)}
                </span>
              )}
            </div>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-1">
              {STATUS_LABELS[vehicle.status]} · {vehicle.speed} km/h · {shortAddress(vehicle.location)} ·{" "}
              {formatDateTime(vehicle.lastUpdated)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>
        <div className="flex-1">
          <LiveMap center={[vehicle.latitude, vehicle.longitude]} zoom={15}>
            <VehicleMarker vehicle={vehicle} />
          </LiveMap>
        </div>
      </div>
    </div>
  )
}
