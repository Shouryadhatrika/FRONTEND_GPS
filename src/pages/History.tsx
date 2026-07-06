import { useEffect, useMemo, useRef, useState } from "react"
import { AdvancedMarker } from "@vis.gl/react-google-maps"
import { ArrowRight, Clock, Flag, Gauge, MapPin, Pause, Play, Route as RouteIcon, Timer } from "lucide-react"
import type { HistoryResponse, Vehicle } from "@/types"
import { getHistory, getLive } from "@/api/live"
import { toLatLngLiteral } from "@/utils/googleMaps"
import { cn, formatTime } from "@/utils/helpers"
import { segmentTrips, formatLegDuration, type TripLeg } from "@/utils/tripSegmentation"
import LiveMap from "@/components/maps/LiveMap"
import GoogleMapsPolyline from "@/components/maps/GoogleMapsPolyline"
import LoadingSpinner from "@/components/common/LoadingSpinner"
import TripDetailModal from "@/components/history/TripDetailModal"

const SPEEDS = [1, 2, 5, 10] as const
const STEP_MS = 700

function todayStr(): string {
  return new Date().toISOString().slice(0, 10)
}

export default function History() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [vehicleId, setVehicleId] = useState<number | "">("")
  const [date, setDate] = useState(todayStr())
  const [data, setData] = useState<HistoryResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1)
  const [index, setIndex] = useState(0)
  const [selectedLeg, setSelectedLeg] = useState<TripLeg | null>(null)

  useEffect(() => {
    getLive({}).then((list) => {
      setVehicles(list)
      if (list.length) setVehicleId(list[0].id)
    })
  }, [])

  const points = useMemo<Array<[number, number]>>(
    () => (data ? data.route.map((p) => [p.latitude, p.longitude]) : []),
    [data],
  )

  const legs = useMemo<TripLeg[]>(() => (data ? segmentTrips(data.route) : []), [data])

  const start = async () => {
    if (vehicleId === "") return
    setLoading(true)
    setPlaying(false)
    setIndex(0)
    try {
      const res = await getHistory({ vehicleId, fromDate: `${date}T00:00:00`, toDate: `${date}T23:59:59` })
      setData(res)
    } finally {
      setLoading(false)
    }
  }

  // Playback engine
  const playingRef = useRef(playing)
  playingRef.current = playing
  useEffect(() => {
    if (!playing || !data) return
    const id = setInterval(() => {
      setIndex((i) => {
        if (i >= data.route.length - 1) {
          setPlaying(false)
          return i
        }
        return i + 1
      })
    }, STEP_MS / speed)
    return () => clearInterval(id)
  }, [playing, speed, data])

  const current = data?.route[index]
  const traveled = useMemo<Array<[number, number]>>(
    () => points.slice(0, index + 1),
    [points, index],
  )

  const togglePlay = () => {
    if (!data) return
    if (index >= data.route.length - 1) setIndex(0)
    setPlaying((p) => !p)
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col">
      {/* Controls */}
      <div className="flex flex-wrap items-end gap-3 border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-[#0f1a28]">
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Vehicle</label>
          <select
            value={vehicleId === "" ? "" : String(vehicleId)}
            onChange={(e) => setVehicleId(e.target.value === "" ? "" : Number(e.target.value))}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-[13px] outline-none focus:border-[#29abe2] dark:border-slate-700 dark:bg-[#0d1623] dark:text-white"
          >
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.vehicleNo}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Date</label>
          <input
            type="date"
            value={date}
            max={todayStr()}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-[13px] outline-none focus:border-[#29abe2] dark:border-slate-700 dark:bg-[#0d1623] dark:text-white"
          />
        </div>
        <button
          onClick={start}
          disabled={loading || vehicleId === ""}
          className="rounded-lg bg-[#29abe2] px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-[#1d8ec0] disabled:opacity-60"
        >
          {loading ? "Loading..." : "Start"}
        </button>
        <button
          onClick={togglePlay}
          disabled={!data}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-[13px] font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-white/[0.03]"
        >
          {playing ? <Pause size={16} /> : <Play size={16} />}
          {playing ? "Pause" : "Play"}
        </button>
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            Speed: {speed}x
          </label>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={0}
              max={SPEEDS.length - 1}
              step={1}
              value={SPEEDS.indexOf(speed)}
              onChange={(e) => setSpeed(SPEEDS[Number(e.target.value)])}
              className="w-32 accent-[#29abe2]"
            />
            <div className="flex gap-1">
              {SPEEDS.map((s) => (
                <span
                  key={s}
                  className={cn(
                    "text-[10px] font-semibold",
                    s === speed ? "text-[#29abe2]" : "text-slate-400",
                  )}
                >
                  {s}x
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Info cards */}
      {data && (
        <>
          <div className="grid grid-cols-2 gap-px border-b border-slate-200 bg-slate-200 sm:grid-cols-4 lg:grid-cols-7 dark:border-slate-800 dark:bg-slate-800">
            <InfoCard icon={RouteIcon} label="Vehicle" value={data.summary.vehicleNo} />
            <InfoCard icon={Flag} label="Start" value={formatTime(data.summary.startTime)} />
            <InfoCard icon={Flag} label="End" value={formatTime(data.summary.endTime)} />
            <InfoCard icon={Gauge} label="Distance" value={data.summary.distance} />
            <InfoCard icon={Clock} label="Travel" value={data.summary.travelTime} />
            <InfoCard icon={Timer} label="Idle" value={data.summary.idleTime} />
            <InfoCard icon={MapPin} label="Stop" value={data.summary.stopTime} />
          </div>

          {/* Seek Scrubber */}
          <div className="border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-[#0f1a28]">
            <div className="flex items-center gap-3">
              <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                Timeline
              </label>
              <div className="relative flex-1">
                <div className="relative h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  {/* Progress fill */}
                  <div
                    className="h-full bg-[#2563eb] transition-all duration-75"
                    style={{ width: `${(index / (data.route.length - 1)) * 100}%` }}
                  />
                </div>
                {/* Range input (invisible, overlaid) */}
                <input
                  type="range"
                  min={0}
                  max={data.route.length - 1}
                  value={index}
                  onChange={(e) => {
                    setIndex(Number(e.target.value))
                    setPlaying(false)
                  }}
                  onMouseDown={() => setPlaying(false)}
                  onTouchStart={() => setPlaying(false)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  style={{ WebkitAppearance: "slider-horizontal" } as React.CSSProperties}
                />
              </div>
              <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap min-w-max">
                {current ? formatTime(current.timestamp) : "-"}
              </span>
            </div>
          </div>
        </>
      )}

      {/* Map */}
      <div className="relative flex-1">
        {loading ? (
          <LoadingSpinner label="Loading route..." fullHeight />
        ) : !data ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
            <RouteIcon size={36} />
            <p className="text-[13px]">Select a vehicle and date, then press Start.</p>
          </div>
        ) : (
          <>
           <LiveMap points={points}>
  <GoogleMapsPolyline points={points} color="#94a3b8" weight={3} opacity={0.5} />
  <GoogleMapsPolyline points={traveled} color="#29abe2" weight={5} opacity={0.9} />
  {current && (
    <AdvancedMarker position={toLatLngLiteral([current.latitude, current.longitude])}>
      <span
        style={{
          display: "block",
          width: 18,
          height: 18,
          borderRadius: 9999,
          background: "#29abe2",
          border: "2px solid #ffffff",
          boxShadow: "0 1px 3px rgba(0,0,0,0.4)",
        }}
      />
    </AdvancedMarker>
  )}
</LiveMap>
            <div className="absolute bottom-3 left-1/2 z-[2] flex -translate-x-1/2 items-center gap-3 rounded-full bg-white/95 px-4 py-2 text-[12px] shadow-lg dark:bg-[#0f1a28]/95">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {current ? formatTime(current.timestamp) : "-"}
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-500 dark:text-slate-400">{current?.speed ?? 0} km/h</span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-500 dark:text-slate-400">
                {index + 1}/{data.route.length}
              </span>
            </div>
          </>
        )}
      </div>

      {/* Trip legs */}
      {data && legs.length > 0 && (
        <div className="max-h-56 shrink-0 overflow-y-auto border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0f1a28]">
          <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-[#0d1623]">
            <h3 className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              <RouteIcon size={14} />
              Trips ({legs.length})
            </h3>
            <span className="text-[11px] text-slate-400">Segments between stops</span>
          </div>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {legs.map((leg, i) => (
              <li
                key={leg.id}
                className="flex items-center gap-3 px-4 py-2.5 text-[13px] hover:bg-slate-50 dark:hover:bg-white/[0.03]"
              >
                <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                  {i + 1}
                </span>
                <div className="flex min-w-0 flex-1 items-center gap-2 text-slate-700 dark:text-slate-200">
                  <span className="font-semibold">{formatTime(leg.startTime)}</span>
                  <ArrowRight size={13} className="flex-none text-slate-400" />
                  <span className="font-semibold">{formatTime(leg.stopTime)}</span>
                </div>
                <span className="hidden flex-none items-center gap-1 text-slate-500 dark:text-slate-400 sm:flex">
                  <Timer size={13} />
                  {formatLegDuration(leg.startTime, leg.stopTime)}
                </span>
                <button
                  onClick={() => setSelectedLeg(leg)}
                  className="flex-none rounded-lg border border-slate-300 px-3 py-1.5 text-[12px] font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-white/[0.03]"
                >
                  View in Detail
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {selectedLeg && <TripDetailModal leg={selectedLeg} onClose={() => setSelectedLeg(null)} />}
    </div>
  )
}

function InfoCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof RouteIcon
  label: string
  value: string
}) {
  return (
    <div className="bg-white px-3 py-2.5 dark:bg-[#0f1a28]">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
        <Icon size={12} />
        {label}
      </div>
      <p className="mt-0.5 truncate text-[13px] font-bold text-slate-800 dark:text-slate-100">{value}</p>
    </div>
  )
}
