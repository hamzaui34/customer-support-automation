
import {
  LayoutDashboard,
  Ticket,
  BrainCircuit,
  Settings,
  Headset,
  ChevronRight,
} from 'lucide-react'

import { NavLink } from 'react-router-dom'

function Sidebar() {
  const menuItems = [
    { name: 'Overview', icon: LayoutDashboard, path: '/' },
    { name: 'Tickets', icon: Ticket, path: '/tickets' },
    { name: 'AI Insights', icon: BrainCircuit, path: '/ai-insights' },
    { name: 'Settings', icon: Settings, path: '/settings' },
  ]

  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col bg-[#111827] px-5 py-6 text-white">

      {/* Brand */}
      <div className="mb-12 flex items-center gap-3">
        <div className="rounded-xl bg-violet-600 p-2 shadow-lg shadow-violet-950/40">
          <Headset size={24} />
        </div>

        <div>
          <h1 className="text-lg font-bold tracking-tight">
            Aegis Support
          </h1>
          <p className="text-xs text-gray-400">
            AI Control Center
          </p>
        </div>
      </div>

      {/* Navigation */}
      <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-gray-500">
        Workspace
      </p>

      <nav className="flex flex-col gap-2">
        {menuItems.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-all duration-300 ${
                  isActive
                    ? 'bg-violet-600 text-white shadow-lg shadow-violet-950/40'
                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={19} />
                  <span>{item.name}</span>

                  {isActive && (
                    <ChevronRight size={16} className="ml-auto" />
                  )}
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* Bottom Profile */}
      <div className="mt-auto border-t border-gray-800 pt-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-500 font-bold">
            H
          </div>

          <div>
            <p className="text-sm font-semibold">Admin</p>
            <p className="text-xs text-gray-400">Administrator</p>
          </div>
        </div>
      </div>

    </aside>
  )
}

export default Sidebar
