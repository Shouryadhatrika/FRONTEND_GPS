import { useEffect, type ReactNode } from "react"
import { MapContainer, TileLayer, useMap } from "react-leaflet"
import L from "leaflet"
import { MAP_CENTER, MAP_DEFAULT_ZOOM } from "@/utils/constants"

interface FitBoundsProps {
  points: Array<[number, number]>
  center?: [number, number]
  zoom?: number
}

/** Imperatively fits the map to the supplied points (or recenters on a single point). */
function MapController({ points, center, zoom }: FitBoundsProps) {
  const map = useMap()

  useEffect(() => {
    if (center) {
      map.setView(center, zoom ?? 15)
      return
    }
    if (points.length === 0) return
    if (points.length === 1) {
      map.setView(points[0], zoom ?? 14)
      return
    }
    const bounds = L.latLngBounds(points)
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 15 })
  }, [map, points, center, zoom])

  // Ensure correct sizing when the container becomes visible (modals/panels).
  useEffect(() => {
    const id = setTimeout(() => map.invalidateSize(), 120)
    return () => clearTimeout(id)
  }, [map])

  return null
}

interface Props {
  points?: Array<[number, number]>
  center?: [number, number]
  zoom?: number
  className?: string
  children?: ReactNode
}

export default function LiveMap({ points = [], center, zoom, className, children }: Props) {
  return (
    <MapContainer
      center={MAP_CENTER}
      zoom={MAP_DEFAULT_ZOOM}
      scrollWheelZoom
      className={className ?? "h-full w-full"}
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapController points={points} center={center} zoom={zoom} />
      {children}
    </MapContainer>
  )
}
