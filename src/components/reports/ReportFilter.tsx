import { useMemo } from "react"
import type { Vehicle } from "@/types"
import { useAuth } from "@/contexts/AuthContext"
import { getScopedStations, getScopedZones, isScopeLocked } from "@/utils/scope"

export type FilterFieldKey =
  | "zone"
  | "ps"
  | "vehicle"
  | "from"
  | "to"
  | "date"
  | "month"
  | "year"
  | "threshold"
  | "duration"

export type FilterValues = Record<string, string | number | "">

interface Props {
  fields: FilterFieldKey[]
  values: FilterValues
  onChange: (values: FilterValues) => void
  vehicles: Vehicle[]
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

const inputCls =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-[13px] outline-none focus:border-[#29abe2] focus:ring-2 focus:ring-[#29abe2]/20 dark:border-slate-700 dark:bg-[#0d1623] dark:text-white"

const labelCls = "mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400"

export default function ReportFilter({ fields, values, onChange, vehicles }: Props) {
  const { user } = useAuth()
  const zoneLocked = isScopeLocked(user)
  const psLocked = user?.role === "PS"
  const set = (key: string, value: string | number | "") => onChange({ ...values, [key]: value })

  const zoneId = values.zone === "" || values.zone === undefined ? "" : Number(values.zone)
  const psId = values.ps === "" || values.ps === undefined ? "" : Number(values.ps)

  const vehicleOptions = useMemo(() => {
    return vehicles.filter((v) => {
      if (zoneId && v.zoneId !== zoneId) return false
      if (psId && v.psId !== psId) return false
      return true
    })
  }, [vehicles, zoneId, psId])

  const years = useMemo(() => {
    const now = new Date().getFullYear()
    return [now, now - 1, now - 2]
  }, [])

  const field = (key: FilterFieldKey) => {
    switch (key) {
      case "zone":
        return (
          <div key={key}>
            <label className={labelCls}>Zone</label>
            <select
              value={values.zone === undefined ? "" : String(values.zone)}
              onChange={(e) => onChange({ ...values, zone: e.target.value, ps: "", vehicle: "" })}
              disabled={zoneLocked}
              className={inputCls}
            >
              <option value="">All Zones</option>
              {getScopedZones(user).map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name}
                </option>
              ))}
            </select>
          </div>
        )
      case "ps":
        return (
          <div key={key}>
            <label className={labelCls}>Police Station</label>
            <select
              value={values.ps === undefined ? "" : String(values.ps)}
              onChange={(e) => onChange({ ...values, ps: e.target.value, vehicle: "" })}
              disabled={psLocked}
              className={inputCls}
            >
              <option value="">All Stations</option>
              {getScopedStations(user, zoneId).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        )
      case "vehicle":
        return (
          <div key={key}>
            <label className={labelCls}>Vehicle</label>
            <select
              value={values.vehicle === undefined ? "" : String(values.vehicle)}
              onChange={(e) => set("vehicle", e.target.value)}
              className={inputCls}
            >
              <option value="">All Vehicles</option>
              {vehicleOptions.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.vehicleNo}
                </option>
              ))}
            </select>
          </div>
        )
      case "from":
        return (
          <div key={key}>
            <label className={labelCls}>From Date</label>
            <input type="date" value={String(values.from ?? "")} onChange={(e) => set("from", e.target.value)} className={inputCls} />
          </div>
        )
      case "to":
        return (
          <div key={key}>
            <label className={labelCls}>To Date</label>
            <input type="date" value={String(values.to ?? "")} onChange={(e) => set("to", e.target.value)} className={inputCls} />
          </div>
        )
      case "date":
        return (
          <div key={key}>
            <label className={labelCls}>Date</label>
            <input type="date" value={String(values.date ?? "")} onChange={(e) => set("date", e.target.value)} className={inputCls} />
          </div>
        )
      case "month":
        return (
          <div key={key}>
            <label className={labelCls}>Month</label>
            <select value={String(values.month ?? "")} onChange={(e) => set("month", e.target.value)} className={inputCls}>
              <option value="">Select Month</option>
              {MONTHS.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        )
      case "year":
        return (
          <div key={key}>
            <label className={labelCls}>Year</label>
            <select value={String(values.year ?? "")} onChange={(e) => set("year", e.target.value)} className={inputCls}>
              <option value="">Select Year</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        )
      case "threshold":
        return (
          <div key={key}>
            <label className={labelCls}>Speed Threshold (km/h)</label>
            <input
              type="number"
              min={0}
              value={String(values.threshold ?? "")}
              onChange={(e) => set("threshold", e.target.value === "" ? "" : Number(e.target.value))}
              placeholder="e.g. 60"
              className={inputCls}
            />
          </div>
        )
      case "duration":
        return (
          <div key={key}>
            <label className={labelCls}>Min Duration (minutes)</label>
            <input
              type="number"
              min={0}
              value={String(values.duration ?? "")}
              onChange={(e) => set("duration", e.target.value === "" ? "" : Number(e.target.value))}
              placeholder="e.g. 15"
              className={inputCls}
            />
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {fields.map((f) => field(f))}
    </div>
  )
}
