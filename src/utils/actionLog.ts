export interface ActionLogEntry {
  action: string
  params: Record<string, unknown>
  timestamp: string
  result?: Record<string, unknown>
  error?: string
}

class ActionLogManager {
  private logs: ActionLogEntry[] = []
  private maxSize = 100

  log(entry: Omit<ActionLogEntry, "timestamp">): void {
    this.logs.push({
      ...entry,
      timestamp: new Date().toISOString(),
    })
    if (this.logs.length > this.maxSize) {
      this.logs.shift()
    }
  }

  getAll(): ActionLogEntry[] {
    return [...this.logs]
  }

  getLast(count: number): ActionLogEntry[] {
    return this.logs.slice(-count)
  }

  clear(): void {
    this.logs = []
  }
}

export const actionLog = new ActionLogManager()
