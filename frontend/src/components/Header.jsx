
import { Bell, Sparkles } from 'lucide-react'
import GlobalSearch from './GlobalSearch'

function Header({ tickets }) {
  return (
    <header className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">

      {/* Page title */}
      <div>
        <div className="mb-2 flex items-center gap-2">
          <Sparkles size={16} className="text-violet-600" />

          <span className="text-sm font-medium text-violet-600">
            AI Workspace
          </span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-gray-900">
          Overview
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Monitor your customer support operations.
        </p>
      </div>

      {/* Right side */}
      <div className="flex w-full items-center gap-3 sm:w-auto sm:gap-4">

        {/* Global Search */}
        <GlobalSearch tickets={tickets} />

        {/* Notifications */}
        <button
          type="button"
          aria-label="Notifications"
          className="relative shrink-0 rounded-xl border border-gray-200 bg-white p-3 text-gray-600 shadow-sm transition hover:bg-gray-50"
        >
          <Bell size={19} />

          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-violet-600"></span>
        </button>

      </div>
    </header>
  )
}

export default Header
