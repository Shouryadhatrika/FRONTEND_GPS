import L from "leaflet"
import type { VehicleStatus } from "@/types"
import { STATUS_COLORS } from "./constants"

/** Build a colored circular DivIcon for a vehicle status. */
export function statusMarkerIcon(status: VehicleStatus): L.DivIcon {
  const color = STATUS_COLORS[status]
  return L.divIcon({
    className: "ts-vehicle-marker",
    html: `<span style="
      display:block;width:18px;height:18px;border-radius:9999px;
      background:${color};border:3px solid #ffffff;
      box-shadow:0 0 0 1px rgba(0,0,0,0.25),0 1px 4px rgba(0,0,0,0.4);
    "></span>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -10],
  })
}

/** Build a small colored dot icon (used for route markers). */
export function dotIcon(color: string, size = 14): L.DivIcon {
  return L.divIcon({
    className: "ts-dot-marker",
    html: `<span style="
      display:block;width:${size}px;height:${size}px;border-radius:9999px;
      background:${color};border:2px solid #ffffff;
      box-shadow:0 1px 3px rgba(0,0,0,0.4);
    "></span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}
