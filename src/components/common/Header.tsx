import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Bell, HelpCircle, KeyRound, LogOut, Menu, Moon, PanelLeftClose, PanelLeftOpen, Sun, UserCircle2, Users, X } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { useTheme } from "@/contexts/ThemeContext"
import { useNotifications } from "@/hooks/useNotifications"
import { STATUS_COLORS } from "@/utils/constants"
import { cn, formatDateTime } from "@/utils/helpers"
import ChangePasswordModal from "./ChangePasswordModal"
import ContactsModal from "./ContactsModal"
import FaqModal from "./FaqModal"

interface Props {
  onToggleCollapse: () => void
  onToggleMobile: () => void
  collapsed: boolean
}

export default function Header({ onToggleCollapse, onToggleMobile, collapsed }: Props) {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const { notifications, unreadCount, markAsRead, markAllRead } = useNotifications()
  const hasUnreadGeofenceBreach = notifications.some((n) => !n.read && n.type === "GeofenceBreach")
  const [menuOpen, setMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [changePasswordOpen, setChangePasswordOpen] = useState(false)
  const [contactsOpen, setContactsOpen] = useState(false)
  const [faqOpen, setFaqOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false)
    }
    document.addEventListener("mousedown", onClick)
    return () => document.removeEventListener("mousedown", onClick)
  }, [])

  const handleLogout = () => {
    logout()
    navigate("/login", { replace: true })
  }

  const iconBtn =
    "flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-3 dark:border-slate-800 dark:bg-[#0f1a28] sm:px-4">
      <div className="flex items-center gap-1">
        <button onClick={onToggleMobile} className={cn(iconBtn, "lg:hidden")} aria-label="Open menu">
          <Menu size={20} />
        </button>
        <button onClick={onToggleCollapse} className={cn(iconBtn, "hidden lg:flex")} aria-label="Toggle sidebar">
          {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
        </button>
        <div className="ml-1 hidden items-center gap-2 sm:flex">
          <span className="text-[13px] font-semibold text-slate-700 dark:text-slate-200">
            GPS Vehicle Tracking System
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <button onClick={toggleTheme} className={iconBtn} aria-label="Toggle theme">
          {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        {/* Notifications Bell */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen((o) => !o)}
            className={cn(iconBtn, "relative")}
            aria-label="Notifications"
          >
            <Bell size={18} className={cn(hasUnreadGeofenceBreach && "animate-pulse text-red-500")} />
            {unreadCount > 0 && (
              <span
                className={cn(
                  "absolute top-0.5 right-0.5 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold text-white",
                  hasUnreadGeofenceBreach
                    ? "animate-pulse bg-red-600 ring-2 ring-red-400/60"
                    : "bg-red-500",
                )}
              >
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="animate-fade-in absolute right-0 mt-2 w-72 max-h-96 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-[#0f1a28] flex flex-col">
              <div className="border-b border-slate-100 px-4 py-3 flex items-center justify-between dark:border-slate-700">
                <p className="text-[13px] font-semibold text-slate-800 dark:text-slate-100">Notifications</p>
                {unreadCount > 0 && (
                  <button
                    onClick={() => markAllRead()}
                    className="text-[11px] font-medium text-[#2563eb] hover:text-[#1d4ed8] transition-colors dark:text-[#60a5fa] dark:hover:text-[#3b82f6]"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="flex-1 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-4 py-6 text-center text-[12px] text-slate-500 dark:text-slate-400">
                    No notifications
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={cn(
                        "border-b border-slate-100 px-4 py-3 transition-colors dark:border-slate-700",
                        notif.type === "GeofenceBreach"
                          ? "border-l-4 border-l-red-500 bg-red-50 dark:bg-red-950/40"
                          : notif.read
                            ? "bg-white dark:bg-[#0f1a28]"
                            : "bg-blue-50/50 dark:bg-blue-500/5",
                        "hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer"
                      )}
                      onClick={() => !notif.read && markAsRead(notif.id)}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <p
                            className={cn(
                              "text-[12px] text-slate-800 dark:text-slate-100",
                              notif.type === "GeofenceBreach" ? "font-bold" : "font-medium",
                            )}
                          >
                            {notif.vehicleNo}
                          </p>
                          <p
                            className={cn(
                              "text-[11px] text-slate-600 dark:text-slate-400 mt-1",
                              notif.type === "GeofenceBreach" &&
                                "font-bold text-red-700 dark:text-red-300",
                            )}
                          >
                            {notif.message}
                          </p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-500 mt-1.5">
                            {formatDateTime(notif.timestamp)}
                          </p>
                        </div>
                        {!notif.read && (
                          <div
                            className="h-2 w-2 rounded-full flex-shrink-0 mt-1.5"
                            style={{
                              backgroundColor: notif.type === "GeofenceBreach" ? STATUS_COLORS.Stop : "#2563eb",
                            }}
                          />
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="border-t border-slate-100 px-4 py-2 dark:border-slate-700">
                <button
                  onClick={() => {
                    navigate("/alerts")
                    setNotifOpen(false)
                  }}
                  className="w-full text-center text-[12px] font-medium text-[#2563eb] hover:text-[#1d4ed8] transition-colors py-2 dark:text-[#60a5fa] dark:hover:text-[#3b82f6]"
                >
                  View all
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#29abe2]/15 text-[#29abe2]">
              <UserCircle2 size={22} />
            </span>
            <span className="hidden text-left sm:block">
              <span className="block text-[13px] font-semibold leading-tight text-slate-800 dark:text-slate-100">
                {user?.name ?? "User"}
              </span>
              <span className="block text-[11px] leading-tight text-slate-500 dark:text-slate-400">
                {user?.role ?? "PS"}
              </span>
            </span>
          </button>

          {menuOpen && (
            <div className="animate-fade-in absolute right-0 mt-2 w-52 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-[#0f1a28]">
              <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-700">
                <p className="text-[13px] font-semibold text-slate-800 dark:text-slate-100">{user?.name}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{user?.email ?? user?.username}</p>
              </div>
              <button
                onClick={() => {
                  setContactsOpen(true)
                  setMenuOpen(false)
                }}
                className="flex w-full items-center gap-2 px-4 py-2.5 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Users size={16} />
                Contacts
              </button>
              <button
                onClick={() => {
                  setChangePasswordOpen(true)
                  setMenuOpen(false)
                }}
                className="flex w-full items-center gap-2 px-4 py-2.5 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <KeyRound size={16} />
                Reset Password
              </button>
              <button
                onClick={() => {
                  setFaqOpen(true)
                  setMenuOpen(false)
                }}
                className="flex w-full items-center gap-2 px-4 py-2.5 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <HelpCircle size={16} />
                FAQs
              </button>
              <div className="border-t border-slate-100 dark:border-slate-700" />
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-2 px-4 py-2.5 text-[13px] font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
              >
                <LogOut size={16} />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>

      {changePasswordOpen && <ChangePasswordModal onClose={() => setChangePasswordOpen(false)} />}
      {contactsOpen && <ContactsModal onClose={() => setContactsOpen(false)} />}
      {faqOpen && <FaqModal onClose={() => setFaqOpen(false)} />}
    </header>
  )
}
