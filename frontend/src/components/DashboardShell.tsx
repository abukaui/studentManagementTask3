import { useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import Sidebar from './Sidebar'

const DashboardShell = ({ title }: { title: string }) => {
  const auth = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const studentItems = [
    { label: 'Dashboard Overview', to: '/dashboard', icon: '🏠' },
    { label: 'My Courses & Schedule', to: '/dashboard/courses', icon: '📚' },
    { label: 'Grades & Transcripts', to: '/dashboard/grades', icon: '📝' },
    { label: 'Fee Status / Payments', to: '/dashboard/payments', icon: '💳' },
    { label: 'Profile Settings', to: '/dashboard/profile', icon: '👤' },
  ]

  const adminItems = [
    { label: 'Overview Analytics', to: '/admin', icon: '📊' },
    { label: 'Student Management', to: '/admin/students', icon: '👨‍🎓' },
    { label: 'Faculty / Instructor Management', to: '/admin/faculty', icon: '👨‍🏫' },
    { label: 'Course Catalog & Classes', to: '/admin/courses', icon: '📖' },
    { label: 'System Settings', to: '/admin/settings', icon: '⚙️' },
  ]

  const items = auth.userRole === 'admin' ? adminItems : studentItems

  // Determine dynamic title based on current route
  const getPageTitle = () => {
    const path = location.pathname
    if (auth.userRole === 'admin') {
      if (path.includes('/admin/students')) return 'Student Management'
      if (path.includes('/admin/faculty')) return 'Faculty Management'
      if (path.includes('/admin/courses')) return 'Course Catalog'
      if (path.includes('/admin/settings')) return 'System Settings'
      return 'Admin Dashboard'
    } else {
      if (path.includes('/dashboard/courses')) return 'My Courses & Schedule'
      if (path.includes('/dashboard/grades')) return 'Grades & Transcripts'
      if (path.includes('/dashboard/payments')) return 'Fee Status & Payments'
      if (path.includes('/dashboard/profile')) return 'Profile Settings'
      return 'Student Dashboard'
    }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar
        items={items}
        activePath={location.pathname}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onToggleCollapse={() => setSidebarCollapsed((current) => !current)}
        onLinkClick={() => {
          setMobileOpen(false)
          setSidebarCollapsed(true)
        }}
      />

      <div className={`flex flex-1 flex-col overflow-hidden ${sidebarCollapsed ? 'md:pl-20' : 'md:pl-72'}`}>
        <header className="sticky top-0 z-50 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 shadow-sm sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 md:hidden"
            >
              ☰
            </button>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">{auth.userRole === 'admin' ? 'Admin Portal' : 'Student Portal'}</p>
              <h1 className="text-xl font-semibold text-slate-950">{getPageTitle()}</h1>
            </div>
          </div>

          <div className="hidden flex-1 items-center gap-3 md:flex">
            <div className="relative flex-1">
              <input
                type="search"
                placeholder="Search students, courses, reports..."
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <button type="button" className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50">
              🔔
            </button>
            <div className="relative inline-flex items-center gap-3 rounded-full border border-slate-200 bg-white px-4 py-3">
              <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-sm font-semibold text-slate-700">
                {auth.currentUser?.name?.[0] ?? 'U'}
              </div>
              <div className="hidden sm:flex sm:flex-col">
                <span className="text-sm font-semibold text-slate-950">{auth.currentUser?.name ?? 'User'}</span>
                <span className="text-xs uppercase tracking-[0.24em] text-slate-500">{auth.userRole ?? 'Member'}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                auth.logout()
                navigate('/login')
              }}
              className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Log Out
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default DashboardShell
