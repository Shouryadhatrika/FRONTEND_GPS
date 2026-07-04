import ReportPage from "@/components/reports/ReportPage"
import { MovementChart } from "@/components/reports/ReportChartRenderers"

export default function MovementDetail() {
  return (
    <ReportPage
      title="Movement Detailed Report"
      kind="movement-detail"
      fields={["zone", "ps", "vehicle", "from", "to"]}
      renderChart={(data) => <MovementChart data={data} />}
    />
  )
}
