import { useEffect, useMemo, useState } from "react"
import { ArrowDownRight, ArrowUpRight, GitCompareArrows, Minus, Play } from "lucide-react"
import type { ReportResponse, Vehicle } from "@/types"
import { getReport } from "@/api/reports"
import { getLive } from "@/api/live"
import { useAuth } from "@/contexts/AuthContext"
import { getScopedZones, getScopedStations, isScopeLocked } from "@/utils/scope"
import { STATUS_COLORS } from "@/utils/constants"
import { toNumber } from "@/utils/reportAggregation"
import LoadingSpinner from "@/components/common/LoadingSpinner"
import ChartErrorBoundary from "@/components/charts/ChartErrorBoundary"
import CollapsibleChart from "@/components/charts/CollapsibleChart"
import { TrendLineChart, type TrendPoint } from "@/components/charts/ChartPrimitives"
import ExportButtons from "@/components/reports/ExportButtons"

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

/** Metrics exposed by the Month Summary report that we compare day-by-day. */
const METRICS = [
  { key: "Total Distance (km)", label: "Distance", unit: "km", higherIsBetter: true },
  { key: "Running Hours", label: "Active Hours", unit: "h", higherIsBetter: true },
  { key: "Alerts", label: "Alerts", unit: "", higherIsBetter: false },
] as const

type MetricKey = (typeof METRICS)[number]["key"]

interface MonthComparisonRow {
  day: number
  monthA: number | null
  monthB: number | null
  delta: number | null
  deltaPct: number | null
}

const inputCls =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-[13px] outline-none focus:border-[#29abe2] focus:ring-2 focus:ring-[#29abe2]/20 dark:border-slate-700 dark:bg-[#0d1623] dark:text-white"
const labelCls = "mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400"

const now = new Date()
const YEARS = [now.getFullYear(), now.getFullYear() - 1, now.getFullYear() - 2]

/** Sum a metric per day-of-month across all rows of a month-summary response. */
function sumByDay(res: ReportResponse, metric: MetricKey): Map<number, number> {
  const byDay = new Map<number, number>()
  for (const row of res.rows) {
    const day = Number(row.Day)
    if (!Number.isFinite(day)) continue
    byDay.set(day, (byDay.get(day) ?? 0) + toNumber(row[metric]))
  }
  return byDay
}

function round(n: number): number {
  return Math.round(n * 10) / 10
}

export default function MonthComparison() {
  const { user } = useAuth()
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [zone, setZone] = useState<string>(user?.role === "ACP" || user?.role === "PS" ? String(user.zoneId ?? "") : "")
  const [ps, setPs] = useState<string>(user?.role === "PS" ? String(user.psId ?? "") : "")
  const [vehicle, setVehicle] = useState<string>("")
  const [monthA, setMonthA] = useState<string>(String(now.getMonth() === 0 ? 12 : now.getMonth()))
  const [yearA, setYearA] = useState<string>(String(now.getFullYear()))
  const [monthB, setMonthB] = useState<string>(String(now.getMonth() + 1))
  const [yearB, setYearB] = useState<string>(String(now.getFullYear()))
  const [metric, setMetric] = useState<MetricKey>("Total Distance (km)")

  const [dataA, setDataA] = useState<ReportResponse | null>(null)
  const [dataB, setDataB] = useState<ReportResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [generated, setGenerated] = useState(false)

  useEffect(() => {
    getLive({}).then(setVehicles)
  }, [])

  const zoneId = zone === "" ? "" : Number(zone)
  const vehicleOptions = useMemo(
    () => vehicles.filter((v) => (zoneId ? v.zoneId === zoneId : true) && (ps ? v.psId === Number(ps) : true)),
    [vehicles, zoneId, ps],
  )

  const labelA = `${MONTHS[Number(monthA) - 1]} ${yearA}`
  const labelB = `${MONTHS[Number(monthB) - 1]} ${yearB}`

  const compare = async () => {
    setLoading(true)
    setGenerated(true)
    const base = { vehicle_id: vehicle || "", zone: zone || "" }
    try {
      const [resA, resB] = await Promise.all([
        getReport("month-summary", { ...base, month: monthA, year: yearA }),
        getReport("month-summary", { ...base, month: monthB, year: yearB }),
      ])
      setDataA(resA)
      setDataB(resB)
    } finally {
      setLoading(false)
    }
  }

  const metricDef = METRICS.find((m) => m.key === metric)!

  const rows: MonthComparisonRow[] = useMemo(() => {
    if (!dataA || !dataB) return []
    const a = sumByDay(dataA, metric)
    const b = sumByDay(dataB, metric)
    const days = Array.from(new Set([...a.keys(), ...b.keys()])).sort((x, y) => x - y)
    return days.map((day) => {
      const valA = a.has(day) ? round(a.get(day)!) : null
      const valB = b.has(day) ? round(b.get(day)!) : null
      const delta = valA != null && valB != null ? round(valB - valA) : null
      const deltaPct = valA != null && valA !== 0 && valB != null ? round(((valB - valA) / valA) * 100) : null
      return { day, monthA: valA, monthB: valB, delta, deltaPct }
    })
  }, [dataA, dataB, metric])

  const kpis = useMemo(() => {
    if (!dataA || !dataB) return []
    return METRICS.map((m) => {
      const totalA = round([...sumByDay(dataA, m.key).values()].reduce((s, v) => s + v, 0))
      const totalB = round([...sumByDay(dataB, m.key).values()].reduce((s, v) => s + v, 0))
      const pct = totalA !== 0 ? round(((totalB - totalA) / totalA) * 100) : null
      // "Improvement" depends on the metric direction (fewer alerts is better).
      const improved = pct == null ? null : m.higherIsBetter ? pct >= 0 : pct <= 0
      return { ...m, totalA, totalB, pct, improved }
    })
  }, [dataA, dataB])

  const chartData: TrendPoint[] = rows.map((r) => ({ x: r.day, a: r.monthA ?? 0, b: r.monthB ?? 0 }))

  const exportColumns = ["Day", labelA, labelB, "Delta", "Delta %"]
  const exportRows = rows.map((r) => ({
    Day: r.day,
    [labelA]: r.monthA ?? "",
    [labelB]: r.monthB ?? "",
    Delta: r.delta ?? "",
    "Delta %": r.deltaPct != null ? `${r.deltaPct}%` : "",
  }))

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[22px] font-bold text-slate-900 dark:text-white">Month-wise Comparison</h1>
        <p className="text-[13px] text-slate-500 dark:text-slate-400">Compare two months side by side across key fleet metrics.</p>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0f1a28]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <div>
            <label className={labelCls}>Zone</label>
            <select
              value={zone}
              onChange={(e) => { setZone(e.target.value); setPs(""); setVehicle("") }}
              disabled={isScopeLocked(user)}
              className={inputCls}
            >
              <option value="">All Zones</option>
              {getScopedZones(user).map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Police Station</label>
            <select
              value={ps}
              onChange={(e) => { setPs(e.target.value); setVehicle("") }}
              disabled={user?.role === "PS"}
              className={inputCls}
            >
              <option value="">All Stations</option>
              {getScopedStations(user, zoneId).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Vehicle</label>
            <select value={vehicle} onChange={(e) => setVehicle(e.target.value)} className={inputCls}>
              <option value="">All Vehicles</option>
              {vehicleOptions.map((v) => <option key={v.id} value={v.id}>{v.vehicleNo}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Compare Metric</label>
            <select value={metric} onChange={(e) => setMetric(e.target.value as MetricKey)} className={inputCls}>
              {METRICS.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
            </select>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className={labelCls}>Month A</label>
            <select value={monthA} onChange={(e) => setMonthA(e.target.value)} className={inputCls}>
              {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Year A</label>
            <select value={yearA} onChange={(e) => setYearA(e.target.value)} className={inputCls}>
              {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Month B</label>
            <select value={monthB} onChange={(e) => setMonthB(e.target.value)} className={inputCls}>
              {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Year B</label>
            <select value={yearB} onChange={(e) => setYearB(e.target.value)} className={inputCls}>
              {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            onClick={compare}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-[#2563eb] px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-[#1d4ed8] disabled:opacity-60"
          >
            <Play size={16} />
            {loading ? "Comparing..." : "Compare"}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0f1a28]">
          <LoadingSpinner label="Comparing months..." fullHeight />
        </div>
      ) : !generated || !dataA || !dataB ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-16 text-slate-400 shadow-sm dark:border-slate-800 dark:bg-[#0f1a28]">
          <GitCompareArrows size={36} />
          <p className="text-[13px]">Pick two months and click Compare.</p>
        </div>
      ) : (
        <>
          {/* KPI delta cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {kpis.map((k) => {
              const color = k.improved == null ? "#94a3b8" : k.improved ? STATUS_COLORS.Running : STATUS_COLORS.Stop
              const Icon = k.pct == null ? Minus : k.pct >= 0 ? ArrowUpRight : ArrowDownRight
              return (
                <div
                  key={k.key}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0f1a28]"
                >
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{k.label}</p>
                  <div className="mt-2 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-[11px] text-slate-400">{labelA}</p>
                      <p className="text-[18px] font-bold text-slate-500 dark:text-slate-300">{k.totalA}{k.unit && ` ${k.unit}`}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] text-slate-400">{labelB}</p>
                      <p className="text-[22px] font-extrabold text-slate-900 dark:text-white">{k.totalB}{k.unit && ` ${k.unit}`}</p>
                    </div>
                  </div>
                  <div className="mt-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-semibold" style={{ backgroundColor: `${color}18`, color }}>
                    <Icon size={14} />
                    {k.pct == null ? "N/A" : `${k.pct > 0 ? "+" : ""}${k.pct}%`}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-[#0f1a28]">
            <span className="inline-flex items-center rounded-full bg-[#2563eb]/10 px-3 py-1 text-[12px] font-semibold text-[#1d4ed8] dark:text-[#60a5fa]">
              {rows.length} days · {metricDef.label}
            </span>
            <ExportButtons columns={exportColumns} rows={exportRows} fileName="month-comparison" title={`Month Comparison — ${metricDef.label}`} size="sm" />
          </div>

          {/* Chart */}
          <ChartErrorBoundary>
            <CollapsibleChart id="report-chart-month-comparison" title={`${metricDef.label} by Day of Month`}>
              <TrendLineChart
                data={chartData}
                series={[
                  { key: "a", name: labelA, color: "#94a3b8" },
                  { key: "b", name: labelB, color: "#2563eb" },
                ]}
                xLabel="Day of month"
                unit={metricDef.unit}
                showLegend
              />
            </CollapsibleChart>
          </ChartErrorBoundary>

          {/* Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0f1a28]">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[13px]">
                <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-500 dark:bg-[#0d1623] dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Day</th>
                    <th className="px-4 py-3 font-semibold">{labelA}</th>
                    <th className="px-4 py-3 font-semibold">{labelB}</th>
                    <th className="px-4 py-3 font-semibold">Delta</th>
                    <th className="px-4 py-3 font-semibold">Delta %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {rows.map((r) => {
                    const positive = (r.delta ?? 0) > 0
                    const negative = (r.delta ?? 0) < 0
                    const good = metricDef.higherIsBetter ? positive : negative
                    const deltaColor = r.delta == null || r.delta === 0
                      ? undefined
                      : good
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                        : "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400"
                    return (
                      <tr key={r.day} className="hover:bg-slate-50 dark:hover:bg-white/[0.03]">
                        <td className="px-4 py-2.5 font-medium text-slate-700 dark:text-slate-200">{r.day}</td>
                        <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">{r.monthA ?? "—"}</td>
                        <td className="px-4 py-2.5 text-slate-900 dark:text-white">{r.monthB ?? "—"}</td>
                        <td className={`px-4 py-2.5 ${deltaColor ?? "text-slate-500"}`}>
                          {r.delta == null ? "—" : `${r.delta > 0 ? "+" : ""}${r.delta}`}
                        </td>
                        <td className={`px-4 py-2.5 ${deltaColor ?? "text-slate-500"}`}>
                          {r.deltaPct == null ? "—" : `${r.deltaPct > 0 ? "+" : ""}${r.deltaPct}%`}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
