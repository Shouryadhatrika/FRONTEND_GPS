import ReportPage from "@/components/reports/ReportPage"
import { DaySummaryChart } from "@/components/reports/ReportChartRenderers"

export default function DaySummary() {
  return (
    <ReportPage
      title="Day Summary Report"
      kind="day-summary"
      fields={["zone", "ps", "vehicle", "date"]}
      renderChart={(data) => <DaySummaryChart data={data} />}
    />
  )
}
