import { useEffect } from "react"
import { Clock, Flag, MapPin, Timer, X } from "lucide-react"
import type { TripLeg } from "@/utils/tripSegmentation"
import { formatLegDuration } from "@/utils/tripSegmentation"
import { formatTime } from "@/utils/helpers"

interface Props {
  leg: TripLeg
  onClose: () => void
}

export default function TripDetailModal({ leg, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="animate-fade-in w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-[#0f1a28]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Trip Detail</h3>
            <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">
              {formatTime(leg.startTime)} → {formatTime(leg.stopTime)} · {formatLegDuration(leg.startTime, leg.stopTime)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mt-6 space-y-5">
          {/* Start location */}
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-8 w-8 flex-none items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
              <Flag size={16} />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Start</p>
              <p className="text-[14px] font-semibold text-slate-800 dark:text-slate-100">
                {leg.startLocation.address}
              </p>
              <p className="text-[11px] text-slate-400">
                {leg.startLocation.latitude.toFixed(5)}, {leg.startLocation.longitude.toFixed(5)}
              </p>
            </div>
          </div>

          {/* Stop location */}
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-8 w-8 flex-none items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-400">
              <MapPin size={16} />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Stop</p>
              <p className="text-[14px] font-semibold text-slate-800 dark:text-slate-100">
                {leg.stopLocation.address}
              </p>
              <p className="text-[11px] text-slate-400">
                {leg.stopLocation.latitude.toFixed(5)}, {leg.stopLocation.longitude.toFixed(5)}
              </p>
            </div>
          </div>

          {/* Times + duration */}
          <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#0d1623]">
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                <Clock size={12} />
                Start
              </div>
              <p className="mt-1 text-[13px] font-bold text-slate-800 dark:text-slate-100">
                {formatTime(leg.startTime)}
              </p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                <Clock size={12} />
                Stop
              </div>
              <p className="mt-1 text-[13px] font-bold text-slate-800 dark:text-slate-100">
                {formatTime(leg.stopTime)}
              </p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                <Timer size={12} />
                Duration
              </div>
              <p className="mt-1 text-[13px] font-bold text-[#2563eb]">
                {formatLegDuration(leg.startTime, leg.stopTime)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
