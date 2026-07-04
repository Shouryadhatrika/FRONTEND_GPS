import type { StatusCount, Vehicle, VehicleStatus, VehTypeParam } from "@/types"
import { request } from "./client"
import { mockByStatus, mockStatusCount, mockVehicles } from "./mock"

const VEHTYPE_TO_STATUS: Record<VehTypeParam, VehicleStatus> = {
  RunVeh: "Running",
  IdleVeh: "Idle",
  StopVeh: "Stop",
  NosignalVeh: "NoSignal",
}

export function getStatusCount(): Promise<StatusCount> {
  return request<StatusCount>("/vehicles/status-count", { fallback: () => mockStatusCount() })
}

export function getByStatus(vehtype: VehTypeParam): Promise<Vehicle[]> {
  return request<Vehicle[]>("/vehicles/by-status", {
    params: { vehtype },
    fallback: () => mockByStatus(VEHTYPE_TO_STATUS[vehtype]),
  })
}

export interface QuickViewParams {
  fromstatus?: string
  statezone?: number | ""
  hierarchyid?: number | ""
  [key: string]: string | number | undefined | ""
}

export function getQuickView(params: QuickViewParams): Promise<Vehicle[]> {
  return request<Vehicle[]>("/vehicles/quickview", {
    params,
    fallback: () => mockVehicles(),
  })
}
