import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, AreaChart, Area } from "recharts"
import type { StatusCount } from "@/types"
import { useAuth } from "@/contexts/AuthContext"
import { getScopedZones } from "@/utils/scope"
import CollapsibleChart from "@/components/charts/CollapsibleChart"

interface Props {
  data: StatusCount
}

export default function DashboardCharts({ data }: Props) {
  const { user } = useAuth()
  // Area chart data (24h utilisation)
  const hours = Array.from({ length: 24 }, (_, i) => {
    const hour = i
    const utilisation = Math.round((data.running / (data.total || 1)) * 100 + Math.sin(i / 4) * 10)
    return { hour: `${hour}:00`, utilisation: Math.max(0, utilisation) }
  })

  // Bar chart data (vehicles per zone)
  const zoneData = getScopedZones(user).slice(0, 5).map((zone) => ({
    name: zone.name.split("(")[0].trim(),
    vehicles: Math.floor(Math.random() * 40) + 10,
  }))

  // Custom tooltip for area chart with hour and utilisation %
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload?.[0]) {
      return (
        <div className="rounded-lg border border-slate-300 bg-white p-2 shadow-md dark:border-slate-600 dark:bg-slate-900">
          <p className="text-[12px] font-semibold text-slate-900 dark:text-white">{payload[0].payload.hour}</p>
          <p className="text-[12px] font-semibold text-[#2563eb]">{payload[0].value}% utilisation</p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="space-y-4">
      <CollapsibleChart id="hourly-vehicle-activity" title="Hourly Vehicle Activity">
        <ResponsiveContainer width="100%" height={194}>
          <AreaChart data={hours} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="utilisationGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="hour"
              stroke="#6b7280"
              style={{ fontSize: "12px" }}
              tick={{ fill: "#6b7280" }}
            />
            <YAxis
              stroke="#6b7280"
              style={{ fontSize: "12px" }}
              domain={[0, 100]}
              tick={{ fill: "#6b7280" }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="utilisation"
              stroke="#2563eb"
              strokeWidth={2.5}
              fill="url(#utilisationGradient)"
              dot={{ fill: "#2563eb", r: 3.5 }}
              activeDot={{ r: 5, fill: "#2563eb", strokeWidth: 2 }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CollapsibleChart>

      <CollapsibleChart id="vehicles-per-zone" title="Vehicle Count by Zone">
        <ResponsiveContainer width="100%" height={194}>
          <BarChart data={zoneData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis type="number" stroke="#6b7280" style={{ fontSize: "12px" }} />
            <YAxis dataKey="name" type="category" stroke="#6b7280" style={{ fontSize: "11px" }} width={120} />
            <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151" }} />
            <Bar dataKey="vehicles" fill="#2563eb" isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </CollapsibleChart>
    </div>
  )
}
