import type { StatusCount } from "@/types"
import { STATUS_COLORS } from "@/utils/constants"

export function DistributionRow({
  label,
  value,
  total,
  color,
}: {
  label: string
  value: number
  total: number
  color: string
}) {
  const pct = Math.round((value / (total || 1)) * 100)
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[12px]">
        <span className="font-medium text-slate-600 dark:text-slate-300">{label}</span>
        <span className="text-slate-400">
          {value} · {pct}%
        </span>
      </div>
      <span className="block h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
        <span className="block h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
      </span>
    </div>
  )
}

interface Props {
  data: StatusCount
  className?: string
}

/** Fleet-wide Running/Idle/Stop/No-Signal breakdown. Shared by the Dashboard and Analytics Overview. */
export default function FleetDistribution({ data, className }: Props) {
  return (
    <div
      className={
        className ??
        "rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0f1a28]"
      }
    >
      <h2 className="text-[14px] font-bold text-slate-900 dark:text-white">Fleet Distribution</h2>
      <p className="mt-0.5 text-[12px] text-slate-400">Share of total {data.total} vehicles by status</p>
      <div className="mt-4 space-y-3">
        <DistributionRow label="Running" value={data.running} total={data.total} color={STATUS_COLORS.Running} />
        <DistributionRow label="Idle" value={data.idle} total={data.total} color={STATUS_COLORS.Idle} />
        <DistributionRow label="Stop" value={data.stop} total={data.total} color={STATUS_COLORS.Stop} />
        <DistributionRow label="No Signal" value={data.noSignal} total={data.total} color={STATUS_COLORS.NoSignal} />
      </div>
    </div>
  )
}
