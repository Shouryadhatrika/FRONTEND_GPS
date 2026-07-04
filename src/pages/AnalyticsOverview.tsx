import { useEffect, useState, type ReactNode } from "react"
import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"
import type { ReportResponse, StatusCount, Vehicle } from "@/types"
import { getStatusCount } from "@/api/vehicles"
import { getLive } from "@/api/live"
import { getReport } from "@/api/reports"
import { getBreachLog } from "@/utils/geofenceBreachLog"
import { STATUS_COLORS } from "@/utils/constants"
import { countByCategory, parseMinutes, rankBy, type RankedDatum } from "@/utils/reportAggregation"
import { EVENT_TYPE_COLORS } from "@/components/reports/ReportChartRenderers"
import { RankedBarChart, CategoryBarChart } from "@/components/charts/ChartPrimitives"
import ChartErrorBoundary from "@/components/charts/ChartErrorBoundary"
import FleetDistribution from "@/components/dashboard/FleetDistribution"
import LoadingSpinner from "@/components/common/LoadingSpinner"

const CARD_SHELL =
  "flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgb(0_0_0_/_0.04),0_1px_3px_rgb(0_0_0_/_0.06)] dark:border-slate-800 dark:bg-[#0f1a28]"

export default function AnalyticsOverview() {
  const [status, setStatus] = useState<StatusCount | null>(null)
  const [speed, setSpeed] = useState<ReportResponse | null>(null)
  const [idle, setIdle] = useState<ReportResponse | null>(null)
  const [distance, setDistance] = useState<ReportResponse | null>(null)
  const [events, setEvents] = useState<ReportResponse | null>(null)
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    ;(async () => {
      // Zero-friction defaults: last 30 days, all zones, all vehicles — no filters to configure.
      const [statusRes, speedRes, idleRes, distanceRes, eventsRes, vehiclesRes] = await Promise.all([
        getStatusCount(),
        getReport("speed", {}),
        getReport("idle", {}),
        getReport("distance", {}),
        getReport("events", {}),
        getLive({}),
      ])
      if (!active) return
      setStatus(statusRes)
      setSpeed(speedRes)
      setIdle(idleRes)
      setDistance(distanceRes)
      setEvents(eventsRes)
      setVehicles(vehiclesRes)
      setLoading(false)
    })()
    return () => {
      active = false
    }
  }, [])

  const speedRanked = speed ? rankBy(speed.rows, "Vehicle No", "Speed (km/h)", "max", 5) : []
  const idleRanked = idle ? rankBy(idle.rows, "Vehicle No", "Idle Duration", "sum", 5, parseMinutes) : []
  const distanceRanked = distance ? rankBy(distance.rows, "Vehicle No", "Distance (km)", "sum", 5) : []
  const breachRanked = vehicles.length ? rankBreaches(vehicles) : []
  const eventCounts = events ? countByCategory(events.rows, "Event Type") : []

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-bold text-slate-900 dark:text-white">Analytics Overview</h1>
        <p className="text-[13px] text-slate-500 dark:text-slate-400">
          A quick, filter-free snapshot across all reports — last 30 days, all zones, all vehicles. Open a card's
          full report to drill in and filter further.
        </p>
      </div>

      {loading || !status ? (
        <LoadingSpinner label="Loading overview..." fullHeight />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <OverviewCard
            title="Top 5 by Speed"
            subtitle="Max speed recorded, this period"
            viewHref="/reports/speed"
          >
            <RankedBarChart data={speedRanked} color={STATUS_COLORS.Idle} unit="km/h" height={200} />
          </OverviewCard>

          <OverviewCard
            title="Top 5 by Idle Time"
            subtitle="Total idle duration, this period"
            viewHref="/reports/idle"
          >
            <RankedBarChart data={idleRanked} color={STATUS_COLORS.Idle} unit="min" height={200} />
          </OverviewCard>

          <OverviewCard
            title="Top 5 by Distance Covered"
            subtitle="Total distance, this period"
            viewHref="/reports/distance"
          >
            <RankedBarChart data={distanceRanked} unit="km" height={200} />
          </OverviewCard>

          <OverviewCard
            title="Top 5 by Geo-Fence Breaches"
            subtitle="Breach count, this session"
            viewHref="/reports/geofence"
          >
            <RankedBarChart data={breachRanked} color={STATUS_COLORS.Stop} unit="breaches" height={200} />
          </OverviewCard>

          <OverviewCard
            title="Events by Type"
            subtitle="Breakdown across all vehicles"
            viewHref="/reports/events"
          >
            <CategoryBarChart
              data={eventCounts}
              colorFor={(label) => EVENT_TYPE_COLORS[label] ?? "#2563eb"}
              height={200}
            />
          </OverviewCard>

          <div className={CARD_SHELL}>
            {/* FleetDistribution already carries its own "Fleet Distribution" heading and
                description, so it's dropped straight in rather than nested under another title. */}
            <div className="flex-1">
              <FleetDistribution data={status} className="p-0" />
            </div>
            <Link
              to="/"
              className="mt-4 inline-flex items-center gap-1 self-start text-[12px] font-semibold text-[#2563eb] transition hover:text-[#1d4ed8] dark:text-[#60a5fa]"
            >
              View Dashboard <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

/** Ranks vehicles by their logged geofence-breach count (top 5), sourced from geofenceBreachLog.ts. */
function rankBreaches(vehicles: Vehicle[]): RankedDatum[] {
  const log = getBreachLog()
  return vehicles
    .map((v) => ({ label: v.vehicleNo, value: log[v.id]?.count ?? 0 }))
    .filter((d) => d.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 5)
}

function OverviewCard({
  title,
  subtitle,
  viewHref,
  viewLabel = "View full report",
  children,
}: {
  title: string
  subtitle?: string
  viewHref: string
  viewLabel?: string
  children: ReactNode
}) {
  return (
    <div className={CARD_SHELL}>
      <div>
        <h2 className="text-[14px] font-bold text-slate-900 dark:text-white">{title}</h2>
        {subtitle && <p className="mt-0.5 text-[12px] text-slate-400">{subtitle}</p>}
      </div>
      <div className="mt-3 flex-1">
        <ChartErrorBoundary>{children}</ChartErrorBoundary>
      </div>
      <Link
        to={viewHref}
        className="mt-4 inline-flex items-center gap-1 self-start text-[12px] font-semibold text-[#2563eb] transition hover:text-[#1d4ed8] dark:text-[#60a5fa]"
      >
        {viewLabel} <ArrowRight size={13} />
      </Link>
    </div>
  )
}
