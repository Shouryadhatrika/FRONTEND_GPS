import { useState } from "react"
import { AdvancedMarker, InfoWindow } from "@vis.gl/react-google-maps"
import type { Vehicle } from "@/types"
import { STATUS_LABELS } from "@/utils/constants"
import { formatDateTime, shortAddress } from "@/utils/helpers"
import { isValidLatLng, statusMarkerColor, toLatLngLiteral } from "@/utils/googleMaps"

interface Props {
  vehicle: Vehicle
}

export default function VehicleMarker({ vehicle }: Props) {
  const [open, setOpen] = useState(false)
  const latLng: [number, number] = [vehicle.latitude, vehicle.longitude]

  if (!isValidLatLng(latLng)) {
    return null
  }

  const position = toLatLngLiteral(latLng)

  return (
    <>
      <AdvancedMarker position={position} onClick={() => setOpen(true)}>
        <span
          style={{
            display: "block",
            width: 18,
            height: 18,
            borderRadius: 9999,
            background: statusMarkerColor(vehicle.status),
            border: "3px solid #ffffff",
            boxShadow: "0 0 0 1px rgba(0,0,0,0.25), 0 1px 4px rgba(0,0,0,0.4)",
          }}
        />
      </AdvancedMarker>

      {open && (
        <InfoWindow position={position} onCloseClick={() => setOpen(false)}>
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
        </InfoWindow>
      )}
    </>
  )
}