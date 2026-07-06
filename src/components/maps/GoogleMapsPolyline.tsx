import { useEffect } from "react"
import { useMap } from "@vis.gl/react-google-maps"
import { toLatLngLiteral } from "@/utils/googleMaps"

interface Props {
  points: Array<[number, number]>
  color: string
  weight?: number
  opacity?: number
}

/** Imperative wrapper around google.maps.Polyline, since the maps library doesn't ship one as a component. */
export default function GoogleMapsPolyline({ points, color, weight = 4, opacity = 0.85 }: Props) {
  const map = useMap()

  useEffect(() => {
    if (!map || points.length === 0) return

    const polyline = new google.maps.Polyline({
      path: points.map(toLatLngLiteral),
      strokeColor: color,
      strokeWeight: weight,
      strokeOpacity: opacity,
    })
    polyline.setMap(map)

    return () => polyline.setMap(null)
  }, [map, points, color, weight, opacity])

  return null
}