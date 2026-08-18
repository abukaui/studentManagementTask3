import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import DashboardShell from './components/DashboardShell'
import Landing from './page/Landing.tsx'
import Login from './page/Login.tsx'
import RegisterPage from './page/register.tsx'
import Dashboard from './page/Dashboard.tsx'
import CoursesPage from './page/CoursesPage.tsx'
import GradesPage from './page/GradesPage.tsx'
import PaymentsPage from './page/PaymentsPage.tsx'
import ProfilePage from './page/ProfilePage.tsx'
import AdminPortal from './page/AdminPortal.tsx'
import StudentManagementPage from './page/StudentManagementPage.tsx'
import FacultyManagementPage from './page/FacultyManagementPage.tsx'
import CourseCatalogPage from './page/CourseCatalogPage.tsx'
import SettingsPage from './page/SettingsPage.tsx'
import NotFound from './page/NotFound.tsx'

import './App.css'

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardShell title="Student Dashboard" />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="courses" element={<CoursesPage />} />
          <Route path="grades" element={<GradesPage />} />
          <Route path="payments" element={<PaymentsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <DashboardShell title="Admin Dashboard" />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminPortal />} />
          <Route path="students" element={<StudentManagementPage />} />
          <Route path="faculty" element={<FacultyManagementPage />} />
          <Route path="courses" element={<CourseCatalogPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route path="/" element={<Landing />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthProvider>
  )
}

export default App
