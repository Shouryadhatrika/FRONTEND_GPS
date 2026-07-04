import { useEffect, useState } from "react"
import type { AppNotification } from "@/types"
import { getNotifications, markAllNotificationsRead, markNotificationRead } from "@/api/notifications"

export function useNotifications() {
  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    getNotifications()
      .then(setNotifications)
      .finally(() => setLoading(false))
  }, [])

  const unreadCount = notifications.filter((n) => !n.read).length

  const markAsRead = async (id: number) => {
    await markNotificationRead(id)
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    )
  }

  const markAllRead = async () => {
    await markAllNotificationsRead()
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  return { notifications, unreadCount, loading, markAsRead, markAllRead }
}
