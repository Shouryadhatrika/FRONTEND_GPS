import ReportPage from "@/components/reports/ReportPage"
import { EventsChart } from "@/components/reports/ReportChartRenderers"

export default function Events() {
  return (
    <ReportPage
      title="Event Details Report"
      kind="events"
      fields={["zone", "ps", "vehicle", "from", "to"]}
      renderChart={(data) => <EventsChart data={data} />}
    />
  )
}
