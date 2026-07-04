import ReportPage from "@/components/reports/ReportPage"
import { SpeedChart } from "@/components/reports/ReportChartRenderers"

export default function Speed() {
  return (
    <ReportPage
      title="Speed Report"
      kind="speed"
      fields={["zone", "ps", "vehicle", "threshold"]}
      renderChart={(data) => <SpeedChart data={data} />}
    />
  )
}
