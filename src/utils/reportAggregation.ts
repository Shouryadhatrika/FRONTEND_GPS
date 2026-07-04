import type { ReportRow } from "@/types"

export interface RankedDatum {
  label: string
  value: number
}

/** Parse a duration string like "45 min", "1h 20m", "2h", "30m" into total minutes. */
export function parseMinutes(value: string | number | undefined | null): number {
  if (value == null) return 0
  if (typeof value === "number") return value
  const str = String(value).toLowerCase()
  let minutes = 0
  const hMatch = str.match(/(\d+(?:\.\d+)?)\s*h/)
  const mMatch = str.match(/(\d+(?:\.\d+)?)\s*m/)
  if (hMatch) minutes += parseFloat(hMatch[1]) * 60
  if (mMatch) minutes += parseFloat(mMatch[1])
  // Bare number followed by "min" (already captured by mMatch) or plain number
  if (!hMatch && !mMatch) {
    const n = parseFloat(str)
    if (!Number.isNaN(n)) minutes = n
  }
  return Math.round(minutes)
}

/** Coerce a cell to a finite number, returning 0 for non-numeric values. */
export function toNumber(value: string | number | undefined | null): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0
  if (value == null) return 0
  const n = parseFloat(String(value).replace(/[^0-9.-]/g, ""))
  return Number.isFinite(n) ? n : 0
}

type Aggregation = "sum" | "max" | "avg" | "count"

/**
 * Group rows by a label column and aggregate a numeric value column, returning a
 * descending-ranked list. Use `transform` to parse non-numeric cells (e.g. durations).
 */
export function rankBy(
  rows: ReportRow[],
  labelKey: string,
  valueKey: string,
  agg: Aggregation = "sum",
  topN = 10,
  transform: (v: string | number | undefined) => number = toNumber,
): RankedDatum[] {
  const buckets = new Map<string, { total: number; max: number; count: number }>()
  for (const row of rows) {
    const label = String(row[labelKey] ?? "Unknown")
    const val = agg === "count" ? 1 : transform(row[valueKey])
    const b = buckets.get(label) ?? { total: 0, max: 0, count: 0 }
    b.total += val
    b.max = Math.max(b.max, val)
    b.count += 1
    buckets.set(label, b)
  }
  const result: RankedDatum[] = []
  for (const [label, b] of buckets) {
    let value: number
    switch (agg) {
      case "max":
        value = b.max
        break
      case "avg":
        value = b.count > 0 ? b.total / b.count : 0
        break
      case "count":
        value = b.count
        break
      default:
        value = b.total
    }
    result.push({ label, value: Math.round(value * 10) / 10 })
  }
  return result.sort((a, b) => b.value - a.value).slice(0, topN)
}

/** Count occurrences of each distinct value in a column, ranked descending. */
export function countByCategory(rows: ReportRow[], key: string): RankedDatum[] {
  const counts = new Map<string, number>()
  for (const row of rows) {
    const label = String(row[key] ?? "Unknown")
    counts.set(label, (counts.get(label) ?? 0) + 1)
  }
  return Array.from(counts, ([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value)
}
