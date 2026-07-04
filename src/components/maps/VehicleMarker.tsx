import { Marker, Popup } from "react-leaflet"
import type { Vehicle } from "@/types"
import { STATUS_LABELS } from "@/utils/constants"
import { formatDateTime, shortAddress } from "@/utils/helpers"
import { statusMarkerIcon } from "@/utils/leaflet"

interface Props {
  vehicle: Vehicle
}

export default function VehicleMarker({ vehicle }: Props) {
  return (
    <Marker position={[vehicle.latitude, vehicle.longitude]} icon={statusMarkerIcon(vehicle.status)}>
      <Popup>
        <div className="min-w-[180px] space-y-1 text-[12px]">
          <p className="text-[13px] font-bold text-[#0d1b2a]">{vehicle.vehicleNo}</p>
          <p>
            <span className="text-slate-500">Status:</span>{" "}
            <span className="font-semibold">{STATUS_LABELS[vehicle.status]}</span>
          </p>
          <p>
            <span className="text-slate-500">Speed:</span>{" "}
            <span className="font-semibold">{vehicle.speed} km/h</span>
          </p>
          <p>
            <span className="text-slate-500">Location:</span> {shortAddress(vehicle.location)}
          </p>
          <p>
            <span className="text-slate-500">Updated:</span> {formatDateTime(vehicle.lastUpdated)}
          </p>
        </div>
      </Popup>
    </Marker>
  )
}
