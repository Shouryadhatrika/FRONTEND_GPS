import { useState } from "react"
import { NavLink, useLocation } from "react-router-dom"
import {
  Activity,
  AlertCircle,
  BarChart3,
  ChevronDown,
  Eye,
  LayoutGrid,
  MapPin,
  Navigation,
  PieChart,
  RotateCcw,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/utils/helpers"

interface NavItem {
  label: string
  to: string
  icon?: LucideIcon
}

interface NavGroup {
  label: string
  icon: LucideIcon
  children: NavItem[]
}

const DASHBOARD_ITEMS: NavItem[] = [
  { label: "Home", to: "/", icon: LayoutGrid },
  { label: "Quick View", to: "/quickview", icon: Eye },
]

const ADVANCED_ITEMS: NavItem[] = [
  { label: "Alerts", to: "/alerts", icon: AlertCircle },
  { label: "Analytics Overview", to: "/analytics", icon: PieChart },
]

const TRACKING_ITEMS: NavItem[] = [
  { label: "Live Status", to: "/live-status", icon: MapPin },
  { label: "Live Tracking", to: "/live-tracking", icon: Activity },
  { label: "History", to: "/history", icon: RotateCcw },
]

const REPORT_GROUPS: NavGroup[] = [
  {
    label: "Analytical Reports",
    icon: BarChart3,
    children: [
      { label: "Performance", to: "/reports/performance" },
      { label: "Month Summary", to: "/reports/month-summary" },
      { label: "Month Comparison", to: "/reports/month-comparison" },
      { label: "Month-Day Split", to: "/reports/month-day-split" },
      { label: "Day Summary", to: "/reports/day-summary" },
      { label: "Day-Hour Split", to: "/reports/day-hour-split" },
    ],
  },
  {
    label: "Movement Reports",
    icon: Navigation,
    children: [
      { label: "Speed Report", to: "/reports/speed" },
      { label: "Stoppage Report", to: "/reports/stoppage" },
      { label: "Idle Report", to: "/reports/idle" },
      { label: "Distance Report", to: "/reports/distance" },
    ],
  },
  {
    label: "Detailed Reports",
    icon: MapPin,
    children: [
      { label: "Geo-Fence Report", to: "/reports/geofence" },
      { label: "Movement Detailed Report", to: "/reports/movement-detail" },
      { label: "Event Details Report", to: "/reports/events" },
    ],
  },
]

interface Props {
  collapsed: boolean
  mobileOpen: boolean
  onCloseMobile: () => void
}

export default function Sidebar({ collapsed, mobileOpen, onCloseMobile }: Props) {
  const location = useLocation()
  const groupActive = (g: NavGroup) => g.children.some((c) => location.pathname === c.to)

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {}
    REPORT_GROUPS.forEach((g) => {
      init[g.label] = g.children.some((c) => c.to === location.pathname)
    })
    return init
  })

  const toggleGroup = (label: string) => setOpenGroups((s) => ({ ...s, [label]: !s[label] }))

  const sectionLabel = (text: string) =>
    !collapsed ? (
      <p className="px-4 pb-1.5 pt-4 text-[10px] font-bold uppercase tracking-wider text-slate-500">{text}</p>
    ) : (
      <div className="mx-3 my-3 border-t border-white/10" />
    )

  const itemClasses = (active: boolean) =>
    cn(
      "group flex items-center gap-3 rounded-lg px-3 py-2 text-[14px] font-medium transition-colors",
      collapsed && "justify-center px-0",
      active
        ? "bg-[rgba(41,171,226,0.12)] text-[#29abe2]"
        : "text-slate-300 hover:bg-white/[0.06] hover:text-white",
    )

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex flex-col bg-[#0d1b2a] text-white transition-all duration-200 ease-in-out",
          collapsed ? "w-16" : "w-60",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
          "lg:translate-x-0",
        )}
      >
        {/* Brand */}
        <div className={cn("flex h-14 items-center gap-2.5 border-b border-white/10 px-4", collapsed && "justify-center px-0")}>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#29abe2] text-sm font-extrabold text-white">
            TS
          </div>
          {!collapsed && (
            <div className="leading-tight">
              <p className="text-[13px] font-bold">TS Traffic GPS</p>
              <p className="text-[10px] text-slate-400">Hyderabad Police</p>
            </div>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-2 pb-6">
          {sectionLabel("Dashboards")}
          <div className="space-y-0.5">
            {DASHBOARD_ITEMS.map((item) => {
              const Icon = item.icon!
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end
                  onClick={onCloseMobile}
                  className={({ isActive }) => itemClasses(isActive)}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon size={18} className="shrink-0" />
                  {!collapsed && <span>{item.label}</span>}
                </NavLink>
              )
            })}
          </div>

          {sectionLabel("Tracking")}
          <div className="space-y-0.5">
            {TRACKING_ITEMS.map((item) => {
              const Icon = item.icon!
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onCloseMobile}
                  className={({ isActive }) => itemClasses(isActive)}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon size={18} className="shrink-0" />
                  {!collapsed && <span>{item.label}</span>}
                </NavLink>
              )
            })}
          </div>

          {sectionLabel("Reports")}
          <div className="space-y-0.5">
            {REPORT_GROUPS.map((group) => {
              const Icon = group.icon
              const isOpen = collapsed ? false : openGroups[group.label]
              const active = groupActive(group)
              return (
                <div key={group.label}>
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.label)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[14px] font-medium transition-colors",
                      collapsed && "justify-center px-0",
                      active && !isOpen
                        ? "text-[#29abe2]"
                        : "text-slate-300 hover:bg-white/[0.06] hover:text-white",
                    )}
                    title={collapsed ? group.label : undefined}
                  >
                    <Icon size={18} className="shrink-0" />
                    {!collapsed && (
                      <>
                        <span className="flex-1 text-left">{group.label}</span>
                        <ChevronDown
                          size={15}
                          className={cn("transition-transform", isOpen && "rotate-180")}
                        />
                      </>
                    )}
                  </button>
                  {!collapsed && isOpen && (
                    <div className="ml-4 mt-0.5 space-y-0.5 border-l border-white/10 pl-3">
                      {group.children.map((child) => (
                        <NavLink
                          key={child.to}
                          to={child.to}
                          onClick={onCloseMobile}
                          className={({ isActive }) =>
                            cn(
                              "block rounded-md px-3 py-1.5 text-[13px] transition-colors",
                              isActive
                                ? "bg-[rgba(41,171,226,0.12)] text-[#29abe2]"
                                : "text-slate-400 hover:bg-white/[0.06] hover:text-white",
                            )
                          }
                        >
                          {child.label}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {sectionLabel("Advanced")}
          <div className="space-y-0.5">
            {ADVANCED_ITEMS.map((item) => {
              const Icon = item.icon!
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onCloseMobile}
                  className={({ isActive }) => itemClasses(isActive)}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon size={18} className="shrink-0" />
                  {!collapsed && <span>{item.label}</span>}
                </NavLink>
              )
            })}
          </div>
        </nav>
      </aside>
    </>
  )
}
