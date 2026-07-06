import { useEffect, type ReactNode } from "react"
import { Map, useMap } from "@vis.gl/react-google-maps"
import { MAP_CENTER, MAP_DEFAULT_ZOOM } from "@/utils/constants"
import { isValidLatLng, toLatLngLiteral } from "@/utils/googleMaps"

interface FitBoundsProps {
  points: Array<[number, number]>
  center?: [number, number]
  zoom?: number
}

/** Imperatively fits the map to the supplied points (or recenters on a single point). */
function MapController({ points, center, zoom }: FitBoundsProps) {
  const map = useMap()

  useEffect(() => {
    if (!map) return

    if (center) {
      map.panTo(toLatLngLiteral(center))
      map.setZoom(zoom ?? 15)
      return
    }

    // Only trust points with finite, valid numeric coordinates —
    // vehicles without a GPS fix yet can otherwise crash bounds.extend().
    const validPoints = points.filter(isValidLatLng)
    if (validPoints.length === 0) return

    if (validPoints.length === 1) {
      map.panTo(toLatLngLiteral(validPoints[0]))
      map.setZoom(zoom ?? 14)
      return
    }

    const bounds = new google.maps.LatLngBounds()
    validPoints.forEach((p) => bounds.extend(toLatLngLiteral(p)))
    map.fitBounds(bounds, 48)
  }, [map, points, center, zoom])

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
    <Map
      mapId="DEMO_MAP_ID"
      defaultCenter={toLatLngLiteral(MAP_CENTER)}
      defaultZoom={MAP_DEFAULT_ZOOM}
      className={className ?? "h-full w-full"}
      style={{ height: "100%", width: "100%" }}
      gestureHandling="greedy"
      disableDefaultUI={false}
    >
      <MapController points={points} center={center} zoom={zoom} />
      {children}
    </Map>
  )
}