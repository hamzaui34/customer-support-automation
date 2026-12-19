
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  Ticket,
  BarChart3,
  Settings,
  ArrowUpRight,
  X,
} from 'lucide-react'

// Searchable application pages and settings.
// These are navigation entries, not ticket records.
const pageEntries = [
  // AI Insights
  {
    id: 'insights-overview',
    title: 'AI Insights Overview',
    description: 'View support analytics and AI performance.',
    category: 'AI Insights',
    path: '/ai-insights',
    keywords: 'analytics insights charts overview performance dashboard metrics',
  },
  {
    id: 'category-analysis',
    title: 'Category Distribution',
    description: 'Explore ticket categories and their distribution.',
    category: 'AI Insights',
    path: '/ai-insights',
    keywords: 'category distribution billing account access technical bug feature request other classification types',
  },
  {
    id: 'priority-analysis',
    title: 'Priority Analysis',
    description: 'Review High, Normal and Low priority tickets.',
    category: 'AI Insights',
    path: '/ai-insights',
    keywords: 'priority urgency high normal low analysis severity important critical',
  },
  {
    id: 'resolution-analysis',
    title: 'Resolution Rate',
    description: 'Review resolved tickets and resolution performance.',
    category: 'AI Insights',
    path: '/ai-insights',
    keywords: 'resolution resolved rate completion statistics performance closed tickets',
  },

  // General Settings
  {
    id: 'general-settings',
    title: 'General Settings',
    description: 'Application name, language, timezone and date format.',
    category: 'Settings',
    path: '/settings?section=general',
    keywords: 'general application name language timezone date format preferences workspace',
  },

  // AI Configuration
  {
    id: 'ai-configuration',
    title: 'AI Configuration',
    description: 'Review AI provider, model and confidence threshold.',
    category: 'Settings',
    path: '/settings?section=ai',
    keywords: 'ai artificial intelligence configuration provider groq model confidence threshold percentage classification summaries predictions',
  },

  // Integrations
  {
    id: 'integrations',
    title: 'Integrations',
    description: 'Review backend, database and Gmail integration information.',
    category: 'Settings',
    path: '/settings?section=integrations',
    keywords: 'integrations backend api database postgresql gmail email connection services synchronization sync',
  },

  // Ticket Management
  {
    id: 'ticket-management',
    title: 'Ticket Management Settings',
    description: 'Default ticket status, priority and supported categories.',
    category: 'Settings',
    path: '/settings?section=tickets',
    keywords: 'ticket management default status priority categories open in progress resolved support requests',
  },

  // Notifications
  {
    id: 'notifications',
    title: 'Notifications',
    description: 'Review notification preferences and alert settings.',
    category: 'Settings',
    path: '/settings?section=notifications',
    keywords: 'notifications email alerts high priority updates weekly report ai processing messages',
  },

  // Security
  {
    id: 'security',
    title: 'Security Settings',
    description: 'Review credential protection and security information.',
    category: 'Settings',
    path: '/settings?section=security',
    keywords: 'security credentials protection oauth session privacy authentication passwords api keys secrets access',
  },
]

function GlobalSearch({ tickets = [] }) {
  const navigate = useNavigate()

  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)

  const normalizedQuery = query.trim().toLowerCase()

  // Search through all available ticket information.
  const ticketResults = normalizedQuery
    ? tickets
        .filter((ticket) => {
          const searchableText = [
            ticket.id,
            ticket.customer,
            ticket.email,
            ticket.subject,
            ticket.message,
            ticket.category,
            ticket.priority,
            ticket.status,
            ticket.date,
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()

          return searchableText.includes(normalizedQuery)
        })
        .map((ticket) => ({
          id: ticket.id,
          title: ticket.subject,
          description: `${ticket.id} · ${ticket.customer} · ${ticket.status}`,
          category: 'Ticket',
          path: `/tickets?ticket=${encodeURIComponent(ticket.id)}`,
          type: 'ticket',
        }))
    : []

  // Search through application pages and settings.
  const pageResults = normalizedQuery
    ? pageEntries
        .filter((entry) => {
          const searchableText = [
            entry.title,
            entry.description,
            entry.category,
            entry.keywords,
          ]
            .join(' ')
            .toLowerCase()

          return searchableText.includes(normalizedQuery)
        })
        .map((entry) => ({
          ...entry,
          type: entry.category === 'Settings' ? 'settings' : 'insights',
        }))
    : []

  // Show ticket matches first, followed by application pages.
  const results = [...ticketResults, ...pageResults].slice(0, 8)

  const handleResultClick = (result) => {
    navigate(result.path)
    setQuery('')
    setIsOpen(false)
  }

  const handleClear = () => {
    setQuery('')
    setIsOpen(false)
  }

  return (
    <div className="relative w-full sm:w-72 lg:w-80">
      {/* Search Input */}
      <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm transition focus-within:border-violet-400 focus-within:ring-4 focus-within:ring-violet-500/10">
        <Search size={18} className="shrink-0 text-gray-400" />

        <input
          type="text"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setIsOpen(true)
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              handleClear()
            }
          }}
          placeholder="Search tickets, settings, insights..."
          aria-label="Search the application"
          aria-expanded={isOpen && normalizedQuery.length > 0}
          className="min-w-0 flex-1 bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
        />

        {query && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="shrink-0 rounded-md p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Search Results */}
      {isOpen && normalizedQuery && (
        <>
          <button
            type="button"
            aria-label="Close search results"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-30 cursor-default"
          />

          <div className="absolute right-0 z-40 mt-2 max-h-[420px] w-full overflow-y-auto rounded-xl border border-gray-200 bg-white p-2 shadow-xl sm:w-[380px]">
            <div className="flex items-center justify-between px-3 py-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Search results
              </p>

              <span className="text-xs text-gray-400">
                {results.length} found
              </span>
            </div>

            {results.length > 0 ? (
              <div className="space-y-1">
                {results.map((result) => {
                  const ResultIcon =
                    result.type === 'ticket'
                      ? Ticket
                      : result.type === 'settings'
                        ? Settings
                        : BarChart3

                  return (
                    <button
                      key={`${result.type}-${result.id}`}
                      type="button"
                      onClick={() => handleResultClick(result)}
                      className="flex w-full items-start gap-3 rounded-lg p-3 text-left transition hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-violet-500"
                    >
                      <div className="mt-0.5 rounded-lg bg-violet-50 p-2 text-violet-600">
                        <ResultIcon size={17} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-medium text-gray-800">
                            {result.title}
                          </p>

                          <ArrowUpRight
                            size={14}
                            className="shrink-0 text-gray-400"
                          />
                        </div>

                        <p className="mt-1 text-xs leading-5 text-gray-500">
                          {result.description}
                        </p>

                        <span className="mt-2 inline-block rounded-md bg-gray-100 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                          {result.category}
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="px-4 py-10 text-center">
                <Search size={22} className="mx-auto text-gray-300" />

                <p className="mt-3 text-sm font-medium text-gray-700">
                  No results found
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Try another ticket ID, customer name, setting or keyword.
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default GlobalSearch
