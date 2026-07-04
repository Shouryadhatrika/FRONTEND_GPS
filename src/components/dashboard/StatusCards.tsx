import type { StatusCount, VehicleStatus } from "@/types"
import { STATUS_COLORS } from "@/utils/constants"

interface CardDef {
  status: VehicleStatus
  label: string
  count: number
}

interface Props {
  data: StatusCount
  onSelect: (status: VehicleStatus) => void
}

export default function StatusCards({ data, onSelect }: Props) {
  const cards: CardDef[] = [
    { status: "Running", label: "Running", count: data.running },
    { status: "Idle", label: "Idle", count: data.idle },
    { status: "Stop", label: "Stop", count: data.stop },
    { status: "NoSignal", label: "No Signal", count: data.noSignal },
  ]
  const total = data.total || 1

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const pct = Math.round((card.count / total) * 100)
        const color = STATUS_COLORS[card.status]
        return (
          <button
            key={card.status}
            type="button"
            onClick={() => onSelect(card.status)}
            style={{ borderLeftColor: color }}
            className="group flex flex-col rounded-xl border border-slate-200 border-l-[3px] bg-white p-4 text-left shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-[#0f1a28]"
          >
            <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color }}>
              {card.label}
            </span>
            <span className="mt-1.5 text-[28px] font-extrabold leading-none text-slate-900 dark:text-white">
              {card.count}
            </span>
            <span className="mt-1 text-[10px] text-slate-400">of {data.total} vehicles</span>
            <span className="mt-3 block h-[3px] w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
              <span
                className="block h-full rounded-full transition-all duration-500"
                style={{ width: `${pct}%`, backgroundColor: color }}
              />
            </span>
          </button>
        )
      })}
    </div>
  )
}
