import ReportPage from "@/components/reports/ReportPage"
import { PerformanceChart } from "@/components/reports/ReportChartRenderers"

export default function Performance() {
  return (
    <ReportPage
      title="Performance Report"
      kind="performance"
      fields={["zone", "ps", "vehicle", "from", "to"]}
      renderChart={(data) => <PerformanceChart data={data} />}
    />
  )
}
