import { useEffect, useMemo, useState } from "react"
import { Phone, RefreshCw, Search, SlidersHorizontal, X } from "lucide-react"
import type { QuickViewFilter, Vehicle, VehicleStatus } from "@/types"
import { getQuickView } from "@/api/vehicles"
import { useAuth } from "@/contexts/AuthContext"
import { getScopedZones } from "@/utils/scope"
import { cn, formatDateTime, psForZone, shortAddress } from "@/utils/helpers"
import LoadingSpinner from "@/components/common/LoadingSpinner"
import StatusBadge from "@/components/common/StatusBadge"
import ExportButtons from "@/components/reports/ExportButtons"
import VehicleMapModal from "@/components/maps/VehicleMapModal"

type PageSize = 25 | 50 | 100 | "All"

const EMPTY_FILTER: QuickViewFilter = { zoneId: "", psId: "", status: "All" }

const EXPORT_COLUMNS = ["S.No", "Vehicle No", "Police Station", "Driver", "Contact", "Status", "Speed", "Location", "Last Updated"]

export default function QuickView() {
  const { user } = useAuth()
  // ACP/PS users start scoped to their own zone/station; DCP & SuperAdmin see "All".
  const defaultFilter = useMemo<QuickViewFilter>(() => {
    if (user?.role === "ACP") return { zoneId: user.zoneId ?? "", psId: "", status: "All" }
    if (user?.role === "PS") return { zoneId: user.zoneId ?? "", psId: user.psId ?? "", status: "All" }
    return EMPTY_FILTER
  }, [user])

  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [filterOpen, setFilterOpen] = useState(false)
  const [filter, setFilter] = useState<QuickViewFilter>(defaultFilter)
  const [draft, setDraft] = useState<QuickViewFilter>(defaultFilter)
  const [search, setSearch] = useState("")
  const [pageSize, setPageSize] = useState<PageSize>(25)
  const [page, setPage] = useState(1)
  const [mapVehicle, setMapVehicle] = useState<Vehicle | null>(null)

  const load = () => {
    setLoading(true)
    getQuickView({ statezone: filter.zoneId, hierarchyid: filter.psId, fromstatus: filter.status })
      .then(setVehicles)
      .finally(() => setLoading(false))
  }

  useEffect(load, [filter])

  const filtered = useMemo(() => {
    return vehicles.filter((v) => {
      if (filter.zoneId && v.zoneId !== filter.zoneId) return false
      if (filter.psId && v.psId !== filter.psId) return false
      if (filter.status !== "All" && v.status !== filter.status) return false
      if (search && !v.vehicleNo.toLowerCase().includes(search.toLowerCase())) return false
      return true
    })
  }, [vehicles, filter, search])

  const total = filtered.length
  const perPage = pageSize === "All" ? total || 1 : pageSize
  const pageCount = Math.max(1, Math.ceil(total / perPage))
  const currentPage = Math.min(page, pageCount)
  const start = (currentPage - 1) * perPage
  const paged = filtered.slice(start, start + perPage)

  useEffect(() => setPage(1), [search, pageSize, filter])

  const exportRows = filtered.map((v, i) => ({
    "S.No": i + 1,
    "Vehicle No": v.vehicleNo,
    "Police Station": v.psName,
    Driver: v.driverName,
    Contact: v.contactNumber,
    Status: v.status,
    Speed: v.speed,
    Location: shortAddress(v.location),
    "Last Updated": formatDateTime(v.lastUpdated),
  }))

  const openFilter = () => {
    setDraft(filter)
    setFilterOpen(true)
  }
  const applyFilter = () => {
    setFilter(draft)
    setFilterOpen(false)
  }
  const clearFilter = () => {
    setDraft(EMPTY_FILTER)
    setFilter(EMPTY_FILTER)
    setFilterOpen(false)
  }

  const activeFilters =
    (filter.zoneId ? 1 : 0) + (filter.psId ? 1 : 0) + (filter.status !== "All" ? 1 : 0)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 dark:text-white">Quick View</h1>
          <p className="text-[13px] text-slate-500 dark:text-slate-400">{total} vehicles</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={openFilter}
            className="relative inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0f1a28] dark:text-slate-200 dark:hover:bg-white/[0.03]"
          >
            <SlidersHorizontal size={16} />
            Filter
            {activeFilters > 0 && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#29abe2] px-1 text-[10px] font-bold text-white">
                {activeFilters}
              </span>
            )}
          </button>
          <ExportButtons columns={EXPORT_COLUMNS} rows={exportRows} fileName="quick-view" title="Quick View Report" />
          <button
            onClick={load}
            className="inline-flex items-center gap-2 rounded-lg bg-[#29abe2] px-3 py-2 text-[13px] font-semibold text-white transition hover:bg-[#1d8ec0]"
          >
            <RefreshCw size={16} className={cn(loading && "animate-spin")} />
            Refresh
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-[#0f1a28]">
        <div className="relative w-full max-w-xs">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by vehicle number..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-[13px] outline-none focus:border-[#29abe2] focus:ring-2 focus:ring-[#29abe2]/20 dark:border-slate-700 dark:bg-[#0d1623] dark:text-white"
          />
        </div>
        <div className="flex items-center gap-2 text-[13px] text-slate-600 dark:text-slate-300">
          <span>Show</span>
          <select
            value={String(pageSize)}
            onChange={(e) => setPageSize(e.target.value === "All" ? "All" : (Number(e.target.value) as PageSize))}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-[13px] outline-none focus:border-[#29abe2] dark:border-slate-700 dark:bg-[#0d1623] dark:text-white"
          >
            <option value="25">25</option>
            <option value="50">50</option>
            <option value="100">100</option>
            <option value="All">All</option>
          </select>
          <span>entries</span>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0f1a28]">
        {loading ? (
          <LoadingSpinner label="Loading vehicles..." fullHeight />
        ) : total === 0 ? (
          <p className="py-16 text-center text-[13px] text-slate-400">No vehicles match your filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[13px]">
              <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-500 dark:bg-[#0d1623] dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">S.No</th>
                  <th className="px-4 py-3 font-semibold">Vehicle Info</th>
                  <th className="px-4 py-3 font-semibold">Police Station Info</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Speed</th>
                  <th className="px-4 py-3 font-semibold">Last Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {paged.map((v, i) => (
                  <tr key={v.id} className="align-top hover:bg-slate-50 dark:hover:bg-white/[0.03]">
                    <td className="px-4 py-3 text-slate-500">{start + i + 1}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setMapVehicle(v)}
                        className="font-semibold text-[#29abe2] hover:underline"
                      >
                        {v.vehicleNo}
                      </button>
                      <p className="mt-0.5 text-[11px] text-slate-400">Since: {formatDateTime(v.since)}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{shortAddress(v.location)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-700 dark:text-slate-200">{v.driverName}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <Phone size={11} />
                        {v.contactNumber}
                      </p>
                      <p className="text-[11px] text-slate-400">{v.psName}</p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={v.status} />
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-700 dark:text-slate-200">{v.speed} km/h</td>
                    <td className="px-4 py-3 text-slate-500">{formatDateTime(v.lastUpdated)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && total > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 dark:border-slate-800">
            <span className="text-[12px] text-slate-500">
              Showing {start + 1}–{Math.min(start + perPage, total)} of {total}
            </span>
            {pageSize !== "All" && pageCount > 1 && (
              <div className="flex items-center gap-1">
                <PageBtn disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>
                  Prev
                </PageBtn>
                <span className="px-2 text-[12px] text-slate-600 dark:text-slate-300">
                  Page {currentPage} / {pageCount}
                </span>
                <PageBtn disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>
                  Next
                </PageBtn>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Filter slide-out */}
      {filterOpen && (
        <div className="fixed inset-0 z-50" aria-modal="true" role="dialog">
          <div className="absolute inset-0 bg-black/40" onClick={() => setFilterOpen(false)} />
          <div className="animate-slide-in-right absolute right-0 top-0 flex h-full w-full max-w-sm flex-col bg-white shadow-xl dark:bg-[#0f1a28]">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <h3 className="text-[15px] font-bold text-slate-900 dark:text-white">Filters</h3>
              <button
                onClick={() => setFilterOpen(false)}
                className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              <FilterSelect
                label="Zone"
                value={draft.zoneId}
                onChange={(val) => setDraft((d) => ({ ...d, zoneId: val, psId: "" }))}
                options={getScopedZones(user).map((z) => ({ value: z.id, label: z.name }))}
              />
              <FilterSelect
                label="Police Station"
                value={draft.psId}
                onChange={(val) => setDraft((d) => ({ ...d, psId: val }))}
                options={psForZone(draft.zoneId).map((p) => ({ value: p.id, label: p.name }))}
              />
              <div>
                <label className="mb-1.5 block text-[12px] font-semibold text-slate-600 dark:text-slate-300">Status</label>
                <select
                  value={draft.status}
                  onChange={(e) => setDraft((d) => ({ ...d, status: e.target.value as VehicleStatus | "All" }))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-[13px] outline-none focus:border-[#29abe2] focus:ring-2 focus:ring-[#29abe2]/20 dark:border-slate-700 dark:bg-[#0d1623] dark:text-white"
                >
                  <option value="All">All</option>
                  <option value="Running">Running</option>
                  <option value="Idle">Idle</option>
                  <option value="Stop">Stop</option>
                  <option value="NoSignal">No Signal</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2 border-t border-slate-200 p-5 dark:border-slate-800">
              <button
                onClick={clearFilter}
                className="flex-1 rounded-lg border border-slate-300 py-2.5 text-[13px] font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-white/[0.03]"
              >
                Clear
              </button>
              <button
                onClick={applyFilter}
                className="flex-1 rounded-lg bg-[#29abe2] py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#1d8ec0]"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}

      {mapVehicle && <VehicleMapModal vehicle={mapVehicle} onClose={() => setMapVehicle(null)} />}
    </div>
  )
}

function PageBtn({ children, disabled, onClick }: { children: React.ReactNode; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="rounded-lg border border-slate-200 px-3 py-1.5 text-[12px] font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-white/[0.03]"
    >
      {children}
    </button>
  )
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: number | ""
  onChange: (val: number | "") => void
  options: Array<{ value: number; label: string }>
}) {
  return (
    <div>
      <label className="mb-1.5 block text-[12px] font-semibold text-slate-600 dark:text-slate-300">{label}</label>
      <select
        value={value === "" ? "" : String(value)}
        onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-[13px] outline-none focus:border-[#29abe2] focus:ring-2 focus:ring-[#29abe2]/20 dark:border-slate-700 dark:bg-[#0d1623] dark:text-white"
      >
        <option value="">All</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  )
}
