import type { Geofence } from "@/types"
import { mockGeofences } from "./mock"
import { request } from "./client"

export async function getGeofences(): Promise<Geofence[]> {
  return request<Geofence[]>("/api/geofences", {
    fallback: () => mockGeofences(),
  })
}
