import { Navigate, Route, Routes } from "react-router-dom"
import Layout from "@/components/common/Layout"
import PrivateRoute from "@/components/common/PrivateRoute"
import { useAuth } from "@/contexts/AuthContext"
import Login from "@/pages/Login"
import Dashboard from "@/pages/Dashboard"
import QuickView from "@/pages/QuickView"
import Alerts from "@/pages/Alerts"
import AnalyticsOverview from "@/pages/AnalyticsOverview"
import LiveStatus from "@/pages/LiveStatus"
import LiveTracking from "@/pages/LiveTracking"
import History from "@/pages/History"
import Performance from "@/pages/reports/Performance"
import MonthSummary from "@/pages/reports/MonthSummary"
import MonthComparison from "@/pages/reports/MonthComparison"
import MonthDaySplit from "@/pages/reports/MonthDaySplit"
import DaySummary from "@/pages/reports/DaySummary"
import DayHourSplit from "@/pages/reports/DayHourSplit"
import Speed from "@/pages/reports/Speed"
import Stoppage from "@/pages/reports/Stoppage"
import Idle from "@/pages/reports/Idle"
import Distance from "@/pages/reports/Distance"
import Geofence from "@/pages/reports/Geofence"
import MovementDetail from "@/pages/reports/MovementDetail"
import Events from "@/pages/reports/Events"

export default function App() {
  const { isAuthenticated } = useAuth()

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/" replace /> : <Login />} />

      {/* Standard padded pages */}
      <Route
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/quickview" element={<QuickView />} />
        <Route path="/alerts" element={<Alerts />} />
        <Route path="/analytics" element={<AnalyticsOverview />} />
        <Route path="/reports/performance" element={<Performance />} />
        <Route path="/reports/month-summary" element={<MonthSummary />} />
        <Route path="/reports/month-comparison" element={<MonthComparison />} />
        <Route path="/reports/month-day-split" element={<MonthDaySplit />} />
        <Route path="/reports/day-summary" element={<DaySummary />} />
        <Route path="/reports/day-hour-split" element={<DayHourSplit />} />
        <Route path="/reports/speed" element={<Speed />} />
        <Route path="/reports/stoppage" element={<Stoppage />} />
        <Route path="/reports/idle" element={<Idle />} />
        <Route path="/reports/distance" element={<Distance />} />
        <Route path="/reports/geofence" element={<Geofence />} />
        <Route path="/reports/movement-detail" element={<MovementDetail />} />
        <Route path="/reports/events" element={<Events />} />
      </Route>

      {/* Full-bleed map pages */}
      <Route
        element={
          <PrivateRoute>
            <Layout bare />
          </PrivateRoute>
        }
      >
        <Route path="/live-status" element={<LiveStatus />} />
        <Route path="/live-tracking" element={<LiveTracking />} />
        <Route path="/history" element={<History />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
