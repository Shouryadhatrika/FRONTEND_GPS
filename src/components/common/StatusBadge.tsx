import type { VehicleStatus } from "@/types"
import { STATUS_COLORS, STATUS_LABELS } from "@/utils/constants"
import { classForStatus, cn } from "@/utils/helpers"

interface Props {
  status: VehicleStatus
  className?: string
  withDot?: boolean
}

export default function StatusBadge({ status, className, withDot = true }: Props) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
        classForStatus(status),
        className,
      )}
    >
      {withDot && (
        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[status] }} />
      )}
      {STATUS_LABELS[status]}
    </span>
  )
}
