import type { HistoryResponse, Vehicle } from "@/types"
import { request } from "./client"
import { mockHistory, mockVehicles } from "./mock"

export interface LiveParams {
  selectedZone?: number | ""
  action?: "Zone" | "ps"
  [key: string]: string | number | undefined | ""
}

export function getLive(params: LiveParams): Promise<Vehicle[]> {
  return request<Vehicle[]>("/live", {
    params,
    fallback: () => {
      const all = mockVehicles()
      if (params.selectedZone) return all.filter((v) => v.zoneId === params.selectedZone)
      return all
    },
  })
}

export interface HistoryParams {
  vehicleId: number
  fromDate: string
  toDate: string
}

export function getHistory(params: HistoryParams): Promise<HistoryResponse> {
  return request<HistoryResponse>("/live/history", {
    params: { vehicleId: params.vehicleId, fromDate: params.fromDate, toDate: params.toDate },
    fallback: () => mockHistory(params.vehicleId),
  })
}
