import { Link } from 'react-router-dom'

type SidebarItem = {
  label: string
  to: string
  icon: string
}

type SidebarProps = {
  items: SidebarItem[]
  activePath: string
  collapsed: boolean
  mobileOpen: boolean
  onCloseMobile: () => void
  onToggleCollapse: () => void
  onLinkClick: () => void
}

const Sidebar = ({ items, activePath, collapsed, mobileOpen, onCloseMobile, onToggleCollapse, onLinkClick }: SidebarProps) => {
  return (
    <>
      <aside className={`fixed inset-y-0 left-0 z-40 hidden shrink-0 flex-col border-r border-slate-200 bg-white transition-all duration-300 md:flex ${collapsed ? 'w-20 px-2 py-6' : 'w-72 px-4 py-6'}`}>
        <div className={`flex items-center justify-between gap-3 ${collapsed ? 'px-0' : 'px-1'}`}>
          <div className={`flex items-center gap-3 ${collapsed ? 'justify-center w-full' : ''}`}>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-sm font-semibold text-white">S</div>
            {!collapsed ? (
              <div>
                <p className="text-sm font-semibold text-slate-950">Student Portal</p>
                <p className="text-xs text-slate-500">Modern SaaS UI</p>
              </div>
            ) : null}
          </div>
          <button
            type="button"
            className="rounded-full border border-slate-200 bg-slate-100 p-2 text-slate-600 transition hover:bg-slate-200"
            onClick={onToggleCollapse}
            aria-label="Toggle sidebar"
          >
            {collapsed ? '›' : '‹'}
          </button>
        </div>

        <nav className="mt-8 flex flex-1 flex-col gap-1">
          {items.map((item) => {
            const isActive = activePath === item.to
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`group flex items-center gap-3 rounded-3xl px-3 py-3 text-sm font-medium transition ${isActive ? 'bg-slate-100 text-slate-950 shadow-sm' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'}`}
              >
                <span className="text-lg">{item.icon}</span>
                {!collapsed ? <span>{item.label}</span> : null}
              </Link>
            )
          })}
        </nav>
      </aside>

      <div className={`fixed inset-0 z-50 bg-slate-950/40 transition-opacity duration-300 md:hidden ${mobileOpen ? 'opacity-100 visible' : 'pointer-events-none opacity-0 invisible'}`} onClick={onCloseMobile} />
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 transform bg-white shadow-xl transition-transform duration-300 md:hidden ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4">
          <div>
            <p className="text-sm font-semibold text-slate-950">Student Portal</p>
            <p className="text-xs text-slate-500">Dashboard</p>
          </div>
          <button type="button" onClick={onCloseMobile} className="rounded-full border border-slate-200 bg-slate-100 p-2 text-slate-600">
            ✕
          </button>
        </div>
        <nav className="flex flex-col gap-1 p-4">
          {items.map((item) => {
            const isActive = activePath === item.to
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => {
                  onLinkClick()
                  onCloseMobile()
                }}
                className={`group flex items-center gap-3 rounded-3xl px-3 py-3 text-sm font-medium transition ${isActive ? 'bg-slate-100 text-slate-950' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'}`}
              >
                <span className="text-lg">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>
      </aside>
    </>
  )
}

export default Sidebar
