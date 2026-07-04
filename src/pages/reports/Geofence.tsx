import ReportPage from "@/components/reports/ReportPage"
import { GeofenceChart } from "@/components/reports/ReportChartRenderers"

export default function Geofence() {
  return (
    <ReportPage
      title="Geo-Fence Report"
      kind="geofence"
      fields={["zone", "ps", "vehicle"]}
      renderChart={(data) => <GeofenceChart data={data} />}
    />
  )
}
