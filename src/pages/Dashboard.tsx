import { useCallback, useEffect, useRef, useState } from "react"
import { RefreshCw } from "lucide-react"
import type { StatusCount, VehicleStatus } from "@/types"
import { getStatusCount } from "@/api/vehicles"
import StatusCards from "@/components/dashboard/StatusCards"
import FleetDistribution from "@/components/dashboard/FleetDistribution"
import DashboardCharts from "@/components/dashboard/DashboardCharts"
import VehicleModal from "@/components/dashboard/VehicleModal"
import LoadingSpinner from "@/components/common/LoadingSpinner"
import { cn, formatTime } from "@/utils/helpers"

const REFRESH_MS = 10_000

export default function Dashboard() {
  const [data, setData] = useState<StatusCount | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [selected, setSelected] = useState<VehicleStatus | null>(null)

  const load = useCallback(async (initial = false) => {
    if (initial) setLoading(true)
    else setRefreshing(true)
    try {
      const res = await getStatusCount()
      setData(res)
      setLastUpdated(new Date())
    } finally {
      if (initial) setLoading(false)
      else setRefreshing(false)
    }
  }, [])

  const loadRef = useRef(load)
  loadRef.current = load

  useEffect(() => {
    loadRef.current(true)
    const id = setInterval(() => loadRef.current(false), REFRESH_MS)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 dark:text-white">Dashboard</h1>
          <p className="text-[13px] text-slate-500 dark:text-slate-400">
            Fleet status overview
            {lastUpdated && <span> · Updated {formatTime(lastUpdated)}</span>}
          </p>
        </div>
        <button
          onClick={() => load(false)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-[#0f1a28] dark:text-slate-200 dark:hover:bg-white/[0.03]"
        >
          <RefreshCw size={16} className={cn(refreshing && "animate-spin")} />
          Refresh
        </button>
      </div>

      {loading || !data ? (
        <LoadingSpinner label="Loading dashboard..." fullHeight />
      ) : (
        <>
          <StatusCards data={data} onSelect={setSelected} />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <FleetDistribution
              data={data}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0f1a28] lg:col-span-2"
            />

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0f1a28]">
              <h2 className="text-[14px] font-bold text-slate-900 dark:text-white">Quick Stats</h2>
              <div className="mt-4 space-y-3">
                <StatRow label="Total Vehicles" value={data.total} />
                <StatRow label="Active (Running)" value={data.running} />
                <StatRow
                  label="Offline (No Signal)"
                  value={data.noSignal}
                />
                <StatRow
                  label="Utilisation"
                  value={`${Math.round((data.running / (data.total || 1)) * 100)}%`}
                />
              </div>
              <p className="mt-4 text-[11px] text-slate-400">Click any status card above to view its vehicle list.</p>
            </div>
          </div>

          <DashboardCharts data={data} />
        </>
      )}

      {selected && <VehicleModal status={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}

function StatRow({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-100 pb-2 last:border-0 dark:border-slate-800">
      <span className="text-[13px] text-slate-600 dark:text-slate-300">{label}</span>
      <span className="text-[15px] font-bold text-slate-900 dark:text-white">{value}</span>
    </div>
  )
}
