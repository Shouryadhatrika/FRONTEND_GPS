import { useState } from "react"
import { Outlet, useLocation } from "react-router-dom"
import { Sparkles } from "lucide-react"
import Sidebar from "./Sidebar"
import Header from "./Header"
import AssistantPanel from "@/components/assistant/AssistantPanel"
import { useAuth } from "@/contexts/AuthContext"
import { getLive } from "@/api/live"
import { cn } from "@/utils/helpers"

interface Props {
  /** When true the page renders full-bleed (maps), without padding or header offset gap. */
  bare?: boolean
}

export default function Layout({ bare = false }: Props) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [assistantOpen, setAssistantOpen] = useState(false)
  const [vehicles, setVehicles] = useState<any[]>([])
  const { user } = useAuth()
  const location = useLocation()

  // Load vehicles for assistant
  const loadVehicles = async () => {
    try {
      const data = await getLive({})
      setVehicles(data)
    } catch {
      // Fallback handled by API
    }
  }

  // Only show assistant on authenticated routes (not login)
  const isAuthenticated = user && location.pathname !== "/login"

  return (
    <div className="min-h-screen bg-[#f0f4f8] dark:bg-[#0a121d]">
      <Sidebar collapsed={collapsed} mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className={cn("flex min-h-screen flex-col transition-all duration-200", collapsed ? "lg:pl-16" : "lg:pl-60")}>
        <Header
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((c) => !c)}
          onToggleMobile={() => setMobileOpen((o) => !o)}
        />
        <main className={cn("flex-1", bare ? "overflow-hidden" : "p-4 sm:p-5")}>
          <Outlet />
        </main>
      </div>

      {/* AI Assistant FAB */}
      {isAuthenticated && (
        <>
          <button
            onClick={() => {
              setAssistantOpen(true)
              loadVehicles()
            }}
            className="fixed right-6 bottom-6 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#2563eb] text-white shadow-lg transition hover:bg-[#1d4ed8] active:scale-95"
            aria-label="Open AI Assistant"
          >
            <Sparkles size={24} />
          </button>

          {assistantOpen && (
            <AssistantPanel
              vehicles={vehicles}
              onClose={() => setAssistantOpen(false)}
              onTrackVehicles={(vehicleIds) => {
                // Navigate to live-tracking with selected vehicles
                window.location.href = `/live-tracking?vehicles=${vehicleIds.join(",")}`
              }}
              onToggleGeofences={(show) => {
                localStorage.setItem("showGeofences", show ? "true" : "")
              }}
            />
          )}
        </>
      )}
    </div>
  )
}
