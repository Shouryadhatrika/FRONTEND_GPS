import ReportPage from "@/components/reports/ReportPage"
import { DistanceChart } from "@/components/reports/ReportChartRenderers"

export default function Distance() {
  return (
    <ReportPage
      title="Distance Report"
      kind="distance"
      fields={["zone", "ps", "vehicle", "from", "to"]}
      renderChart={(data) => <DistanceChart data={data} />}
    />
  )
}
