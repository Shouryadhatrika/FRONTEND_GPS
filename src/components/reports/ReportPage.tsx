import { useEffect, useState, type ReactNode } from "react"
import { FileBarChart, Play } from "lucide-react"
import type { ReportResponse, Vehicle } from "@/types"
import { getReport, type ReportKind } from "@/api/reports"
import { getLive } from "@/api/live"
import { useAuth } from "@/contexts/AuthContext"
import { isScopeLocked } from "@/utils/scope"
import { formatTime } from "@/utils/helpers"
import LoadingSpinner from "@/components/common/LoadingSpinner"
import ChartErrorBoundary from "@/components/charts/ChartErrorBoundary"
import ReportFilter, { type FilterFieldKey, type FilterValues } from "./ReportFilter"
import ReportTable from "./ReportTable"
import ExportButtons from "./ExportButtons"

interface Props {
  title: string
  kind: ReportKind
  fields: FilterFieldKey[]
  /** Optional report-specific chart, rendered between the toolbar and the table. */
  renderChart?: (data: ReportResponse) => ReactNode
}

/** Maps filter field keys to backend query parameter names. */
const PARAM_MAP: Partial<Record<FilterFieldKey, string>> = {
  vehicle: "vehicle_id",
  from: "from",
  to: "to",
  date: "date",
  month: "month",
  year: "year",
  threshold: "threshold",
  duration: "duration",
}

export default function ReportPage({ title, kind, fields, renderChart }: Props) {
  const { user } = useAuth()
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [values, setValues] = useState<FilterValues>(() => {
    // ACP/PS users open their reports already scoped to their own zone/station.
    if (user && isScopeLocked(user)) {
      const initial: FilterValues = {}
      if (user.zoneId !== undefined) initial.zone = user.zoneId
      if (user.role === "PS" && user.psId !== undefined) initial.ps = user.psId
      return initial
    }
    return {}
  })
  const [data, setData] = useState<ReportResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [generated, setGenerated] = useState(false)
  const [generatedAt, setGeneratedAt] = useState<Date | null>(null)

  useEffect(() => {
    getLive({}).then(setVehicles)
  }, [])

  const generate = async () => {
    setLoading(true)
    setGenerated(true)
    const params: Record<string, string | number | "" | undefined> = {}
    fields.forEach((f) => {
      const apiKey = PARAM_MAP[f]
      if (apiKey && values[f] !== undefined && values[f] !== "") params[apiKey] = values[f]
    })
    try {
      const res = await getReport(kind, params)
      setData(res)
      setGeneratedAt(new Date())
    } finally {
      setLoading(false)
    }
  }

  const fileName = kind
  const exportRows = data ? data.rows.map((r) => ({ ...r })) : []
  const chart = data && renderChart ? renderChart(data) : null

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[22px] font-bold text-slate-900 dark:text-white">{title}</h1>
        <p className="text-[13px] text-slate-500 dark:text-slate-400">Configure filters and generate the report.</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0f1a28]">
        <ReportFilter fields={fields} values={values} onChange={setValues} vehicles={vehicles} />
        <div className="mt-4 flex justify-end">
          <button
            onClick={generate}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-[#2563eb] px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-[#1d4ed8] disabled:opacity-60"
          >
            <Play size={16} />
            {loading ? "Generating..." : "Generate Report"}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0f1a28]">
          <LoadingSpinner label="Generating report..." fullHeight />
        </div>
      ) : !generated || !data ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-16 text-slate-400 shadow-sm dark:border-slate-800 dark:bg-[#0f1a28]">
          <FileBarChart size={36} />
          <p className="text-[13px]">No report generated yet. Set your filters and click Generate Report.</p>
        </div>
      ) : data.rows.length === 0 ? (
        <p className="rounded-xl border border-slate-200 bg-white py-16 text-center text-[13px] text-slate-400 shadow-sm dark:border-slate-800 dark:bg-[#0f1a28]">
          No records found for the selected filters.
        </p>
      ) : (
        <>
          {/* 1. Toolbar: record count on the left, generated time + exports on the right */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-[#0f1a28]">
            <span className="inline-flex items-center rounded-full bg-[#2563eb]/10 px-3 py-1 text-[12px] font-semibold text-[#1d4ed8] dark:text-[#60a5fa]">
              Showing {data.rows.length} records
            </span>
            <div className="flex flex-wrap items-center gap-3">
              {generatedAt && (
                <span className="text-[12px] text-slate-400">Generated {formatTime(generatedAt)}</span>
              )}
              <ExportButtons columns={data.columns} rows={exportRows} fileName={fileName} title={title} size="sm" />
            </div>
          </div>

          {/* 2. Report-specific chart (collapsible, isolated from table failures) */}
          {chart && <ChartErrorBoundary>{chart}</ChartErrorBoundary>}

          {/* 3. Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0f1a28]">
            <ReportTable data={data} />
          </div>
        </>
      )}
    </div>
  )
}
