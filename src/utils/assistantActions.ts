export type ActionRisk = "low" | "medium"
export type ActionResult = Record<string, unknown>

export interface ActionDefinition<TParams = Record<string, unknown>> {
  name: string
  title: string
  risk: ActionRisk
  paramsInterface: TParams
  confirmLabel: string
}

export interface AssistantAction<TParams = Record<string, unknown>> {
  type: string
  params: TParams
  title: string
  risk: ActionRisk
  confirmLabel: string
}

export const ACTIONS = {
  trackVehicles: {
    name: "trackVehicles",
    title: "Track Vehicles",
    risk: "low" as ActionRisk,
    confirmLabel: "Track on map",
  },
  toggleGeofences: {
    name: "toggleGeofences",
    title: "Toggle Geofences",
    risk: "low" as ActionRisk,
    confirmLabel: "Toggle now",
  },
  acknowledgeAlert: {
    name: "acknowledgeAlert",
    title: "Mark Alert Read",
    risk: "low" as ActionRisk,
    confirmLabel: "Mark as read",
  },
  acknowledgeAllAlerts: {
    name: "acknowledgeAllAlerts",
    title: "Mark All Alerts Read",
    risk: "low" as ActionRisk,
    confirmLabel: "Mark all read",
  },
  generateReport: {
    name: "generateReport",
    title: "Generate Report",
    risk: "medium" as ActionRisk,
    confirmLabel: "Generate and export",
  },
} as const

export function getAction(name: string): ActionDefinition | undefined {
  return (ACTIONS as unknown as Record<string, ActionDefinition>)[name]
}
