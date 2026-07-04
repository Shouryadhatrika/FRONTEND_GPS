import { Circle, Polygon, Tooltip } from "react-leaflet"
import type { Geofence } from "@/types"
import { ZONES } from "@/utils/constants"

interface Props {
  geofences: Geofence[]
}

const ZONE_COLORS: Record<number, string> = {
  1: "#ec4899", // pink
  2: "#06b6d4", // cyan
  3: "#a855f7", // purple
  4: "#f59e0b", // amber
  5: "#10b981", // emerald
  6: "#8b5cf6", // violet
  7: "#ef4444", // red
  8: "#3b82f6", // blue
  9: "#6366f1", // indigo
}

export default function GeofenceLayer({ geofences }: Props) {
  return (
    <>
      {geofences.map((geofence) => {
        const color = ZONE_COLORS[geofence.zoneId] || "#6b7280"
        
        return geofence.shape === "circle" && geofence.center && geofence.radiusMeters ? (
          <Circle
            key={geofence.id}
            center={geofence.center}
            radius={geofence.radiusMeters}
            pathOptions={{
              color,
              fill: true,
              fillColor: color,
              fillOpacity: 0.1,
              weight: 2,
              opacity: 0.7,
              dashArray: "5, 5",
            }}
          >
            <Tooltip>{geofence.name}</Tooltip>
          </Circle>
        ) : geofence.shape === "polygon" && geofence.points && geofence.points.length > 0 ? (
          <Polygon
            key={geofence.id}
            positions={geofence.points}
            pathOptions={{
              color,
              fill: true,
              fillColor: color,
              fillOpacity: 0.1,
              weight: 2,
              opacity: 0.7,
            }}
          >
            <Tooltip>{geofence.name}</Tooltip>
          </Polygon>
        ) : null
      })}
    </>
  )
}
