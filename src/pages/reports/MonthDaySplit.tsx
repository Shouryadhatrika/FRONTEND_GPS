import ReportPage from "@/components/reports/ReportPage"
import { MonthDaySplitChart } from "@/components/reports/ReportChartRenderers"

export default function MonthDaySplit() {
  return (
    <ReportPage
      title="Month-Day Split Report"
      kind="month-day-split"
      fields={["zone", "ps", "vehicle", "month", "year"]}
      renderChart={(data) => <MonthDaySplitChart data={data} />}
    />
  )
}
