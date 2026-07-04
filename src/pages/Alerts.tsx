import { useState } from "react"
import { ChevronDown } from "lucide-react"
import type { AppNotification, NotificationType, VehicleStatus } from "@/types"
import { useNotifications } from "@/hooks/useNotifications"
import { STATUS_COLORS } from "@/utils/constants"
import { getBreachCount } from "@/utils/geofenceBreachLog"
import { formatDateTime, cn } from "@/utils/helpers"

const NOTIFICATION_TYPES: NotificationType[] = ["GeofenceBreach", "IgnitionOn", "IgnitionOff", "NoSignal", "Overspeed"]

export default function Alerts() {
  const { notifications, markAsRead, markAllRead } = useNotifications()
  const [filterType, setFilterType] = useState<NotificationType | "All">("All")
  const [filterVehicle, setFilterVehicle] = useState("")
  const [sortBy, setSortBy] = useState<"newest" | "oldest">("newest")

  const uniqueVehicles = Array.from(new Set(notifications.map((n) => n.vehicleNo))).sort()

  let filtered = notifications
  if (filterType !== "All") {
    filtered = filtered.filter((n) => n.type === filterType)
  }
  if (filterVehicle) {
    filtered = filtered.filter((n) => n.vehicleNo.includes(filterVehicle.toUpperCase()))
  }

  if (sortBy === "oldest") {
    filtered = [...filtered].reverse()
  }

  const typeColors: Record<NotificationType, string> = {
    GeofenceBreach: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400",
    IgnitionOn: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
    IgnitionOff: "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400",
    NoSignal: "bg-gray-100 text-gray-700 dark:bg-gray-500/15 dark:text-gray-400",
    Overspeed: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Alerts & Notifications</h1>
        {notifications.some((n) => !n.read) && (
          <button
            onClick={() => markAllRead()}
            className="px-3 py-1.5 text-sm font-medium bg-[#2563eb] text-white rounded-lg hover:bg-[#1d4ed8] transition-colors"
          >
            Mark all as read
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white dark:bg-[#0d1520] p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
        <div className="flex-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
            Notification Type
          </label>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as NotificationType | "All")}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
          >
            <option value="All">All Types</option>
            {NOTIFICATION_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
            Vehicle No
          </label>
          <input
            type="text"
            placeholder="Search vehicle..."
            value={filterVehicle}
            onChange={(e) => setFilterVehicle(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400"
          />
        </div>

        <div className="flex-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
            Sort
          </label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "newest" | "oldest")}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-slate-500 dark:text-slate-400">
            <p className="text-sm">No notifications match your filters</p>
          </div>
        ) : (
          filtered.map((notif) => (
            <div
              key={notif.id}
              className={cn(
                "p-4 rounded-2xl border transition-colors cursor-pointer",
                notif.type === "GeofenceBreach"
                  ? "border-l-4 border-l-red-500 border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-950/40"
                  : notif.read
                    ? "bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700"
                    : "bg-blue-50 dark:bg-blue-500/5 border-blue-200 dark:border-blue-500/20"
              )}
              onClick={() => !notif.read && markAsRead(notif.id)}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1">
                  <span className={cn("inline-block px-2.5 py-1 rounded-lg text-xs font-semibold", typeColors[notif.type])}>
                    {notif.type}
                  </span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {notif.vehicleNo}
                      </p>
                      {notif.type === "GeofenceBreach" && (
                        <span
                          className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                          style={{
                            backgroundColor: `${STATUS_COLORS.Stop}15`,
                            color: STATUS_COLORS.Stop,
                          }}
                        >
                          Breaches: {getBreachCount(parseInt(notif.vehicleNo.replace(/\D/g, ""), 10) || 0)}
                        </span>
                      )}
                    </div>
                    <p
                      className={cn(
                        "text-sm mt-1",
                        notif.type === "GeofenceBreach"
                          ? "font-bold text-red-700 dark:text-red-300"
                          : "text-slate-600 dark:text-slate-400",
                      )}
                    >
                      {notif.message}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-500 mt-2">
                      {formatDateTime(notif.timestamp)}
                    </p>
                  </div>
                </div>
                {!notif.read && (
                  <div
                    className="h-3 w-3 rounded-full flex-shrink-0 mt-1"
                    style={{ backgroundColor: notif.type === "GeofenceBreach" ? STATUS_COLORS.Stop : "#2563eb" }}
                  />
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
