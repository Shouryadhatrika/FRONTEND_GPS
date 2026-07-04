import type { AppNotification } from "@/types"
import { mockNotifications } from "./mock"
import { request } from "./client"

export async function getNotifications(): Promise<AppNotification[]> {
  return request<AppNotification[]>("/api/notifications", {
    fallback: () => mockNotifications(),
  })
}

export async function markNotificationRead(id: number): Promise<void> {
  await request(`/api/notifications/${id}/read`, {
    method: "POST",
    fallback: () => undefined,
  })
}

export async function markAllNotificationsRead(): Promise<void> {
  await request("/api/notifications/mark-all-read", {
    method: "POST",
    fallback: () => undefined,
  })
}
