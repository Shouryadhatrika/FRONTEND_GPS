import type { ReportResponse } from "@/types"
import { request } from "./client"
import { mockReport } from "./mock"

export type ReportKind =
  | "performance"
  | "month-summary"
  | "month-day-split"
  | "day-summary"
  | "day-hour-split"
  | "speed"
  | "stoppage"
  | "idle"
  | "distance"
  | "geofence"
  | "movement-detail"
  | "events"

const ENDPOINTS: Record<ReportKind, string> = {
  performance: "/reports/performance",
  "month-summary": "/reports/month-summary",
  "month-day-split": "/reports/month-day-split",
  "day-summary": "/reports/day-summary",
  "day-hour-split": "/reports/day-hour-split",
  speed: "/reports/speed",
  stoppage: "/reports/stoppage",
  idle: "/reports/idle",
  distance: "/reports/distance",
  geofence: "/reports/geofence",
  "movement-detail": "/reports/movement-detail",
  events: "/reports/events",
}

export function getReport(
  kind: ReportKind,
  params: Record<string, string | number | undefined | "">,
): Promise<ReportResponse> {
  return request<ReportResponse>(ENDPOINTS[kind], {
    params,
    fallback: () => mockReport(kind),
  })
}
