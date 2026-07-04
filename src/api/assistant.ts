import type { Vehicle } from "@/types"
import { getLive } from "./live"
import { request } from "./client"

export type AssistantResultType = "text" | "vehicleCard" | "vehicleList" | "actionProposal"

export interface AssistantMessage {
  role: "user" | "assistant"
  content: string
}

export interface AssistantResult {
  type: AssistantResultType
  text: string
  data?: Record<string, unknown>
  action?: {
    type: string
    params: Record<string, unknown>
  }
}

interface AssistantContext {
  vehicles: Vehicle[]
  userRole: string
}

export async function askAssistant(
  message: string,
  history: AssistantMessage[],
  context: AssistantContext,
): Promise<AssistantResult> {
  try {
    const response = await request<AssistantResult>("/api/assistant", {
      method: "POST",
      body: JSON.stringify({
        message,
        history,
        context: {
          vehicleCount: context.vehicles.length,
          userRole: context.userRole,
        },
      }),
      fallback: () => localAssistant(message, context.vehicles),
    })
    return response
  } catch {
    return localAssistant(message, context.vehicles)
  }
}

function localAssistant(message: string, vehicles: Vehicle[]): AssistantResult {
  const lower = message.toLowerCase()

  // Vehicle number search
  const vehicleMatch = message.match(/([a-z]{2}\d{2}[a-z]{2}\d{4})/i)
  if (vehicleMatch) {
    const vehicleNo = vehicleMatch[1].toUpperCase()
    const vehicle = vehicles.find((v) => v.vehicleNo === vehicleNo)
    if (vehicle) {
      return {
        type: "vehicleCard",
        text: `Found vehicle ${vehicleNo}. Would you like to track it on the map?`,
        data: { vehicle },
        action: {
          type: "trackVehicles",
          params: { vehicleIds: [vehicle.id] },
        },
      }
    }
  }

  // Status filtering
  if (lower.includes("offline") || lower.includes("no signal")) {
    const offline = vehicles.filter((v) => v.status === "NoSignal")
    if (offline.length > 0) {
      return {
        type: "vehicleList",
        text: `Found ${offline.length} offline vehicles.`,
        data: { vehicles: offline.slice(0, 5) },
      }
    }
  }

  if (lower.includes("idle") || lower.includes("parked")) {
    const idle = vehicles.filter((v) => v.status === "Idle")
    if (idle.length > 0) {
      return {
        type: "vehicleList",
        text: `Found ${idle.length} idle vehicles.`,
        data: { vehicles: idle.slice(0, 5) },
      }
    }
  }

  if (lower.includes("running")) {
    const running = vehicles.filter((v) => v.status === "Running")
    if (running.length > 0) {
      return {
        type: "vehicleList",
        text: `Found ${running.length} running vehicles.`,
        data: { vehicles: running.slice(0, 5) },
      }
    }
  }

  // Geofence commands
  if (lower.includes("geofence") && (lower.includes("show") || lower.includes("enable"))) {
    return {
      type: "actionProposal",
      text: "Enable geofence overlay on the live tracking map?",
      action: {
        type: "toggleGeofences",
        params: { show: true },
      },
    }
  }

  if (lower.includes("geofence") && (lower.includes("hide") || lower.includes("disable"))) {
    return {
      type: "actionProposal",
      text: "Disable geofence overlay?",
      action: {
        type: "toggleGeofences",
        params: { show: false },
      },
    }
  }

  // Report generation
  if (lower.includes("report")) {
    return {
      type: "actionProposal",
      text: "Generate a performance report for today?",
      action: {
        type: "generateReport",
        params: { kind: "performance" },
      },
    }
  }

  // Default response
  return {
    type: "text",
    text: "I can help you track vehicles, view alerts, generate reports, and manage geofences. Try asking about a specific vehicle number (e.g., 'TS09PA6386') or a status (e.g., 'show offline vehicles').",
  }
}
