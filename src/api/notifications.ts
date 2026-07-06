import type { AppNotification } from "@/types"
import { mockNotifications } from "./mock"
import { request } from "./client"

export async function getNotifications(): Promise<AppNotification[]> {
  return request<AppNotification[]>("/notifications", {
    fallback: () => mockNotifications(),
  })
}

export async function markNotificationRead(id: number): Promise<void> {
  await request(`/notifications/${id}/read`, {
    method: "POST",
    fallback: () => undefined,
  })
}

export async function markAllNotificationsRead(): Promise<void> {
  await request("/notifications/mark-all-read", {
    method: "POST",
    fallback: () => undefined,
  })
}
