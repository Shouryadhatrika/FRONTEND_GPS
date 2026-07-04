import ReportPage from "@/components/reports/ReportPage"
import { StoppageChart } from "@/components/reports/ReportChartRenderers"

export default function Stoppage() {
  return (
    <ReportPage
      title="Stoppage Report"
      kind="stoppage"
      fields={["zone", "ps", "vehicle", "duration"]}
      renderChart={(data) => <StoppageChart data={data} />}
    />
  )
}
