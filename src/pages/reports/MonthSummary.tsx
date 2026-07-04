import ReportPage from "@/components/reports/ReportPage"
import { MonthSummaryChart } from "@/components/reports/ReportChartRenderers"

export default function MonthSummary() {
  return (
    <ReportPage
      title="Month Summary Report"
      kind="month-summary"
      fields={["zone", "ps", "vehicle", "month", "year"]}
      renderChart={(data) => <MonthSummaryChart data={data} />}
    />
  )
}
