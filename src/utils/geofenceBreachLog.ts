// Geofence breach tracking
// Persisted to localStorage, with breach count and last breach timestamp per vehicle

const STORAGE_KEY = "geofence_breach_log"

export interface BreachLog {
  [vehicleId: number]: {
    count: number
    lastBreachAt: string // ISO timestamp
  }
}

export function getBreachLog(): BreachLog {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : {}
  } catch {
    return {}
  }
}

export function setBreachLog(log: BreachLog): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(log))
}

export function incrementBreachCount(vehicleId: number): void {
  const log = getBreachLog()
  if (!log[vehicleId]) {
    log[vehicleId] = { count: 0, lastBreachAt: new Date().toISOString() }
  }
  log[vehicleId].count += 1
  log[vehicleId].lastBreachAt = new Date().toISOString()
  setBreachLog(log)
}

export function getBreachCount(vehicleId: number): number {
  const log = getBreachLog()
  return log[vehicleId]?.count ?? 0
}

export function clearBreachLog(): void {
  localStorage.removeItem(STORAGE_KEY)
}

export function resetDailyBreaches(): void {
  const log = getBreachLog()
  // Reset all counts daily (can be called from a useEffect on app load)
  const now = new Date()
  const today = now.toISOString().split("T")[0]
  
  Object.keys(log).forEach((vehicleId) => {
    const key = parseInt(vehicleId, 10)
    const lastBreach = new Date(log[key].lastBreachAt).toISOString().split("T")[0]
    if (lastBreach !== today) {
      log[key].count = 0
    }
  })
  
  setBreachLog(log)
}
