import ReportPage from "@/components/reports/ReportPage"
import { DayHourSplitChart } from "@/components/reports/ReportChartRenderers"

export default function DayHourSplit() {
  return (
    <ReportPage
      title="Day-Hour Split Report"
      kind="day-hour-split"
      fields={["zone", "ps", "vehicle", "date"]}
      renderChart={(data) => <DayHourSplitChart data={data} />}
    />
  )
}
