import type { ReactNode } from "react"
import type { ReportResponse, ReportRow } from "@/types"
import { STATUS_COLORS } from "@/utils/constants"
import { countByCategory, parseMinutes, rankBy, toNumber, type RankedDatum } from "@/utils/reportAggregation"
import CollapsibleChart from "@/components/charts/CollapsibleChart"
import { CategoryBarChart, RankedBarChart, TrendLineChart, type TrendPoint } from "@/components/charts/ChartPrimitives"

const BRAND = "#2563eb"

/** Consistent event-type colors, aligned with the Alerts page palette. */
export const EVENT_TYPE_COLORS: Record<string, string> = {
  "Ignition ON": STATUS_COLORS.Running,
  "Ignition OFF": "#f97316",
  "Harsh Braking": STATUS_COLORS.Idle,
  "Over Speed": "#d97706",
  "Geo-Fence": STATUS_COLORS.Stop,
  Panic: "#b91c1c",
}

/** Sum a numeric column grouped by a key, preserving first-seen order (chronological-friendly). */
function trendByGroup(
  rows: ReportRow[],
  xKey: string,
  valueKey: string,
  seriesKey = "value",
): TrendPoint[] {
  const order: string[] = []
  const sums = new Map<string, number>()
  for (const row of rows) {
    const x = String(row[xKey] ?? "")
    if (!sums.has(x)) order.push(x)
    sums.set(x, (sums.get(x) ?? 0) + toNumber(row[valueKey]))
  }
  return order.map((x) => ({ x, [seriesKey]: Math.round((sums.get(x) ?? 0) * 10) / 10 }))
}

/** Numeric sort helper for day/hour x-values so lines read left-to-right. */
function sortNumeric(points: TrendPoint[]): TrendPoint[] {
  return [...points].sort((a, b) => parseFloat(String(a.x)) - parseFloat(String(b.x)))
}

interface RendererProps {
  data: ReportResponse
}

function Chart({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <CollapsibleChart id={id} title={title}>
      {children}
    </CollapsibleChart>
  )
}

export function PerformanceChart({ data }: RendererProps) {
  const ranked = rankBy(data.rows, "Vehicle No", "Distance (km)", "sum", 10)
  return (
    <Chart id="report-chart-performance" title="Top Vehicles by Distance Covered">
      <RankedBarChart data={ranked} unit="km" />
    </Chart>
  )
}

export function MonthSummaryChart({ data }: RendererProps) {
  const points = sortNumeric(trendByGroup(data.rows, "Day", "Total Distance (km)", "distance"))
  return (
    <Chart id="report-chart-month-summary" title="Daily Distance Trend">
      <TrendLineChart data={points} series={[{ key: "distance", name: "Distance (km)", color: BRAND }]} xLabel="Day of month" unit="km" />
    </Chart>
  )
}

export function MonthDaySplitChart({ data }: RendererProps) {
  const points = trendByGroup(data.rows, "Date", "Distance (km)", "distance")
  return (
    <Chart id="report-chart-month-day-split" title="Distance by Date">
      <TrendLineChart data={points} series={[{ key: "distance", name: "Distance (km)", color: BRAND }]} unit="km" />
    </Chart>
  )
}

export function DaySummaryChart({ data }: RendererProps) {
  const points = trendByGroup(data.rows, "Hour", "Distance (km)", "distance")
  return (
    <Chart id="report-chart-day-summary" title="Distance by Hour of Day">
      <TrendLineChart data={points} series={[{ key: "distance", name: "Distance (km)", color: BRAND }]} xLabel="Hour" unit="km" />
    </Chart>
  )
}

export function DayHourSplitChart({ data }: RendererProps) {
  const points = trendByGroup(data.rows, "Hour Slot", "Distance (km)", "distance")
  return (
    <Chart id="report-chart-day-hour-split" title="Distance by Hour Slot">
      <TrendLineChart data={points} series={[{ key: "distance", name: "Distance (km)", color: BRAND }]} unit="km" />
    </Chart>
  )
}

export function SpeedChart({ data }: RendererProps) {
  const ranked = rankBy(data.rows, "Vehicle No", "Speed (km/h)", "max", 10)
  return (
    <Chart id="report-chart-speed" title="Vehicles Ranked by Max Speed">
      <RankedBarChart data={ranked} unit="km/h" color={STATUS_COLORS.Idle} />
    </Chart>
  )
}

export function StoppageChart({ data }: RendererProps) {
  const ranked = rankBy(data.rows, "Vehicle No", "Duration", "sum", 10, parseMinutes)
  return (
    <Chart id="report-chart-stoppage" title="Total Stoppage Duration by Vehicle">
      <RankedBarChart data={ranked} unit="min" />
    </Chart>
  )
}

export function IdleChart({ data }: RendererProps) {
  const ranked = rankBy(data.rows, "Vehicle No", "Idle Duration", "sum", 10, parseMinutes)
  return (
    <Chart id="report-chart-idle" title="Total Idle Time by Vehicle">
      <RankedBarChart data={ranked} unit="min" color={STATUS_COLORS.Idle} />
    </Chart>
  )
}

export function DistanceChart({ data }: RendererProps) {
  const ranked = rankBy(data.rows, "Vehicle No", "Distance (km)", "sum", 10)
  return (
    <Chart id="report-chart-distance" title="Distance Covered by Vehicle">
      <RankedBarChart data={ranked} unit="km" />
    </Chart>
  )
}

export function GeofenceChart({ data }: RendererProps) {
  const ranked = rankBy(data.rows, "Vehicle No", "", "count", 10)
  return (
    <Chart id="report-chart-geofence" title="Geo-Fence Breaches by Vehicle">
      <RankedBarChart data={ranked} unit="breaches" color={STATUS_COLORS.Stop} />
    </Chart>
  )
}

export function EventsChart({ data }: RendererProps) {
  const counts: RankedDatum[] = countByCategory(data.rows, "Event Type")
  return (
    <Chart id="report-chart-events" title="Events by Type">
      <CategoryBarChart data={counts} colorFor={(label) => EVENT_TYPE_COLORS[label] ?? BRAND} />
    </Chart>
  )
}

/**
 * Movement Detailed Report intentionally has no summary chart unless a single vehicle is
 * selected — in which case a small speed-over-time sparkline for that window is shown.
 */
export function MovementChart({ data }: RendererProps): ReactNode {
  const vehicles = new Set(data.rows.map((r) => String(r["Vehicle No"] ?? "")))
  if (vehicles.size !== 1) return null
  // Rows are newest-first in the mock; reverse for chronological left-to-right.
  const points: TrendPoint[] = [...data.rows]
    .reverse()
    .map((r, i) => ({ x: i + 1, speed: toNumber(r["Speed"]) }))
  return (
    <Chart id="report-chart-movement" title={`Speed Over Time · ${[...vehicles][0]}`}>
      <TrendLineChart data={points} series={[{ key: "speed", name: "Speed (km/h)", color: BRAND }]} xLabel="Sample" unit="km/h" height={200} />
    </Chart>
  )
}
