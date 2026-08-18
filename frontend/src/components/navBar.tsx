import { Link } from 'react-router-dom'

type NavBarLink = {
  label: string
  to: string
}

type NavBarProps = {
  className?: string
  links: NavBarLink[]
  userName: string
  userRole: string | null
  onLogout: () => void
}

const NavBar = ({ className, links, userName, userRole, onLogout }: NavBarProps) => {
  return (
    <nav className={`${className ?? ''} border-b border-slate-200 bg-slate-50`}>
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-6 px-4 py-3 md:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white">
            S
          </div>
          <div>
            <p className="text-lg font-semibold text-slate-950">Student Management</p>
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Dashboard</p>
          </div>
        </div>

        <div className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="text-sm font-medium text-slate-700 transition hover:text-slate-900"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-3 sm:flex">
            <p className="text-sm text-slate-700">Hi, {userName}</p>
            <span className="rounded-full bg-slate-100 px-3 py-2 text-sm text-slate-600">{userRole}</span>
            <button
              type="button"
              onClick={onLogout}
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default NavBar;