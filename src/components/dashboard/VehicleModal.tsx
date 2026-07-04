import { useEffect, useState } from "react"
import { X } from "lucide-react"
import type { Vehicle, VehicleStatus } from "@/types"
import { getByStatus } from "@/api/vehicles"
import { STATUS_LABELS, STATUS_TO_VEHTYPE } from "@/utils/constants"
import { formatDateTime, shortAddress } from "@/utils/helpers"
import LoadingSpinner from "@/components/common/LoadingSpinner"
import StatusBadge from "@/components/common/StatusBadge"

interface Props {
  status: VehicleStatus
  onClose: () => void
}

export default function VehicleModal({ status, onClose }: Props) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)
    getByStatus(STATUS_TO_VEHTYPE[status])
      .then((data) => {
        if (active) setVehicles(data)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [status])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="animate-fade-in flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl dark:bg-[#0f1a28]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h3 className="text-[15px] font-bold text-slate-900 dark:text-white">
            {STATUS_LABELS[status]} Vehicles List
          </h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-auto">
          {loading ? (
            <LoadingSpinner label="Loading vehicles..." fullHeight />
          ) : vehicles.length === 0 ? (
            <p className="py-16 text-center text-[13px] text-slate-400">No vehicles found.</p>
          ) : (
            <table className="w-full border-collapse text-[13px]">
              <thead className="sticky top-0 bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-500 dark:bg-[#0d1623] dark:text-slate-400">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">S.No</th>
                  <th className="px-4 py-2.5 font-semibold">Vehicle No</th>
                  <th className="px-4 py-2.5 font-semibold">PS Name</th>
                  <th className="px-4 py-2.5 font-semibold">Status</th>
                  <th className="px-4 py-2.5 font-semibold">Location</th>
                  <th className="px-4 py-2.5 font-semibold">Last Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {vehicles.map((v, i) => (
                  <tr key={v.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.03]">
                    <td className="px-4 py-2.5 text-slate-500">{i + 1}</td>
                    <td className="px-4 py-2.5 font-semibold text-slate-800 dark:text-slate-100">{v.vehicleNo}</td>
                    <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">{v.psName}</td>
                    <td className="px-4 py-2.5">
                      <StatusBadge status={v.status} />
                    </td>
                    <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">{shortAddress(v.location)}</td>
                    <td className="px-4 py-2.5 text-slate-500">{formatDateTime(v.lastUpdated)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="border-t border-slate-200 px-5 py-3 text-right dark:border-slate-800">
          <span className="text-[12px] text-slate-500">
            Total: <span className="font-semibold text-slate-700 dark:text-slate-200">{vehicles.length}</span> vehicles
          </span>
        </div>
      </div>
    </div>
  )
}
