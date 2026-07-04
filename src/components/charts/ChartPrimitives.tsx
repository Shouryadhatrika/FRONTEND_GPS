import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import type { RankedDatum } from "@/utils/reportAggregation"

const AXIS = "#94a3b8"
const GRID = "#e2e8f033"
const tooltipStyle = {
  backgroundColor: "#0f1a28",
  border: "1px solid #334155",
  borderRadius: 8,
  fontSize: 12,
  color: "#e2e8f0",
}

const BRAND = "#2563eb"

/** Horizontal bar chart of ranked {label, value} data (descending). */
export function RankedBarChart({
  data,
  color = BRAND,
  unit = "",
  height = 260,
}: {
  data: RankedDatum[]
  color?: string
  unit?: string
  height?: number
}) {
  if (data.length === 0) return <EmptyChart />
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16, top: 4, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} horizontal={false} />
        <XAxis type="number" stroke={AXIS} tick={{ fontSize: 11, fill: AXIS }} />
        <YAxis dataKey="label" type="category" stroke={AXIS} tick={{ fontSize: 11, fill: AXIS }} width={130} />
        <Tooltip
          contentStyle={tooltipStyle}
          cursor={{ fill: "#94a3b81a" }}
          formatter={(v) => [`${v}${unit ? ` ${unit}` : ""}`, "Value"]}
        />
        <Bar dataKey="value" fill={color} radius={[0, 4, 4, 0]} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  )
}

/** Vertical bar chart where each category can carry its own color. */
export function CategoryBarChart({
  data,
  colorFor,
  color = BRAND,
  unit = "",
  height = 260,
}: {
  data: RankedDatum[]
  colorFor?: (label: string) => string
  color?: string
  unit?: string
  height?: number
}) {
  if (data.length === 0) return <EmptyChart />
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ left: 0, right: 8, top: 4, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
        <XAxis dataKey="label" stroke={AXIS} tick={{ fontSize: 11, fill: AXIS }} interval={0} angle={-12} textAnchor="end" height={54} />
        <YAxis stroke={AXIS} tick={{ fontSize: 11, fill: AXIS }} />
        <Tooltip
          contentStyle={tooltipStyle}
          cursor={{ fill: "#94a3b81a" }}
          formatter={(v) => [`${v}${unit ? ` ${unit}` : ""}`, "Count"]}
        />
        <Bar dataKey="value" fill={color} radius={[4, 4, 0, 0]} isAnimationActive={false}>
          {colorFor && data.map((d) => <Cell key={d.label} fill={colorFor(d.label)} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export interface TrendPoint {
  x: string | number
  [series: string]: string | number
}

export interface TrendSeries {
  key: string
  name: string
  color: string
}

/** Multi-series line chart over a shared x-axis. */
export function TrendLineChart({
  data,
  series,
  xLabel,
  unit = "",
  height = 260,
  showLegend = false,
}: {
  data: TrendPoint[]
  series: TrendSeries[]
  xLabel?: string
  unit?: string
  height?: number
  showLegend?: boolean
}) {
  if (data.length === 0) return <EmptyChart />
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ left: 0, right: 16, top: 8, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
        <XAxis dataKey="x" stroke={AXIS} tick={{ fontSize: 11, fill: AXIS }} label={xLabel ? { value: xLabel, position: "insideBottom", offset: -2, fill: AXIS, fontSize: 11 } : undefined} />
        <YAxis stroke={AXIS} tick={{ fontSize: 11, fill: AXIS }} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v, n) => [`${v}${unit ? ` ${unit}` : ""}`, n]} />
        {showLegend && <Legend wrapperStyle={{ fontSize: 12 }} />}
        {series.map((s) => (
          <Line
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.name}
            stroke={s.color}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
            connectNulls
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  )
}

function EmptyChart() {
  return (
    <div className="flex h-[200px] items-center justify-center text-[13px] text-slate-400">
      Not enough data to render a chart.
    </div>
  )
}
