import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import MainLayout from '@/components/layout/MainLayout'
import LoginPage from '@/pages/auth/LoginPage'
import DashboardPage from '@/pages/dashboard/DashboardPage'
import RoomsPage from '@/pages/rooms/RoomsPage'
import BookingsPage from '@/pages/bookings/BookingsPage'
import CalendarPage from '@/pages/bookings/CalendarPage'
import FrontDeskPage from '@/pages/frontdesk/FrontDeskPage'
import HousekeepingPage from '@/pages/housekeeping/HousekeepingPage'
import BillingPage from '@/pages/billing/BillingPage'
import ReportsPage from '@/pages/reports/ReportsPage'
import UsersPage from '@/pages/users/UsersPage'
import ProtectedRoute from '@/routes/ProtectedRoute'
import { UserRole } from '@/types'

function App() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />}
      />

      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />

          <Route path="/rooms" element={
            <ProtectedRoute roles={[UserRole.ADMIN, UserRole.MANAGER, UserRole.FRONT_DESK]}>
              <RoomsPage />
            </ProtectedRoute>
          } />

          <Route path="/bookings" element={
            <ProtectedRoute roles={[UserRole.ADMIN, UserRole.MANAGER, UserRole.FRONT_DESK]}>
              <BookingsPage />
            </ProtectedRoute>
          } />

          <Route path="/calendar" element={
            <ProtectedRoute roles={[UserRole.ADMIN, UserRole.MANAGER, UserRole.FRONT_DESK]}>
              <CalendarPage />
            </ProtectedRoute>
          } />

          <Route path="/frontdesk" element={
            <ProtectedRoute roles={[UserRole.ADMIN, UserRole.MANAGER, UserRole.FRONT_DESK]}>
              <FrontDeskPage />
            </ProtectedRoute>
          } />

          <Route path="/housekeeping" element={
            <ProtectedRoute roles={[UserRole.ADMIN, UserRole.MANAGER, UserRole.HOUSEKEEPING]}>
              <HousekeepingPage />
            </ProtectedRoute>
          } />

          <Route path="/billing" element={
            <ProtectedRoute roles={[UserRole.ADMIN, UserRole.MANAGER, UserRole.FRONT_DESK]}>
              <BillingPage />
            </ProtectedRoute>
          } />

          <Route path="/reports" element={
            <ProtectedRoute roles={[UserRole.ADMIN, UserRole.MANAGER]}>
              <ReportsPage />
            </ProtectedRoute>
          } />

          <Route path="/users" element={
            <ProtectedRoute roles={[UserRole.ADMIN]}>
              <UsersPage />
            </ProtectedRoute>
          } />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default App
