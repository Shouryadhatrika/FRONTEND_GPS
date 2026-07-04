import ReportPage from "@/components/reports/ReportPage"
import { IdleChart } from "@/components/reports/ReportChartRenderers"

export default function Idle() {
  return (
    <ReportPage
      title="Idle Report"
      kind="idle"
      fields={["zone", "ps", "vehicle", "duration"]}
      renderChart={(data) => <IdleChart data={data} />}
    />
  )
}
