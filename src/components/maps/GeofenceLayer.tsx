import { useEffect } from "react"
import { useMap } from "@vis.gl/react-google-maps"
import type { Geofence } from "@/types"
import { toLatLngLiteral } from "@/utils/googleMaps"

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

/** Renders geofence circles/polygons imperatively, since the maps library doesn't ship shape components. */
export default function GeofenceLayer({ geofences }: Props) {
  const map = useMap()

  useEffect(() => {
    if (!map) return

    const shapes: Array<google.maps.Circle | google.maps.Polygon> = []
    const infoWindow = new google.maps.InfoWindow()

    for (const geofence of geofences) {
      const color = ZONE_COLORS[geofence.zoneId] || "#6b7280"
      let shape: google.maps.Circle | google.maps.Polygon | null = null

      if (geofence.shape === "circle" && geofence.center && geofence.radiusMeters) {
        shape = new google.maps.Circle({
          center: toLatLngLiteral(geofence.center),
          radius: geofence.radiusMeters,
          strokeColor: color,
          strokeOpacity: 0.7,
          strokeWeight: 2,
          fillColor: color,
          fillOpacity: 0.1,
        })
      } else if (geofence.shape === "polygon" && geofence.points && geofence.points.length > 0) {
        shape = new google.maps.Polygon({
          paths: geofence.points.map(toLatLngLiteral),
          strokeColor: color,
          strokeOpacity: 0.7,
          strokeWeight: 2,
          fillColor: color,
          fillOpacity: 0.1,
        })
      }

      if (shape) {
        shape.setMap(map)
        shape.addListener("mouseover", (e: google.maps.MapMouseEvent) => {
          infoWindow.setContent(geofence.name)
          infoWindow.setPosition(e.latLng)
          infoWindow.open(map)
        })
        shape.addListener("mouseout", () => infoWindow.close())
        shapes.push(shape)
      }
    }

    return () => {
      shapes.forEach((s) => s.setMap(null))
      infoWindow.close()
    }
  }, [map, geofences])

  return null
}