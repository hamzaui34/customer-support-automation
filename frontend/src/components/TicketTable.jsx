
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import { Search, ArrowUpDown, RotateCcw } from 'lucide-react'
import TicketDetails from './TicketDetails'

function TicketTable({ tickets, onUpdateTicket }) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [sortBy, setSortBy] = useState('newest')
  const [selectedTicket, setSelectedTicket] = useState(null)

  const [searchParams, setSearchParams] = useSearchParams()
  const ticketId = searchParams.get('ticket')

  const statusFilters = ['All', 'Open', 'In Progress', 'Resolved', 'Closed']
  const priorityFilters = ['All', 'High', 'Normal', 'Low']

  // Find the selected ticket when opened through a URL
  useEffect(() => {
    if (!ticketId) {
      setSelectedTicket(null)
      return
    }

    const matchingTicket = tickets.find(
      (ticket) => ticket.id === ticketId
    )

    if (matchingTicket) {
      setSelectedTicket(matchingTicket)
    }
  }, [ticketId, tickets])

  // Keep the selected ticket synchronized with shared parent data
  const currentSelectedTicket = selectedTicket
    ? tickets.find(
        (ticket) => ticket.id === selectedTicket.id
      ) || selectedTicket
    : null

  const priorityOrder = {
    High: 3,
    Normal: 2,
    Low: 1,
    Pending: 0,
  }

  // Send status updates to App.jsx
  async function handleStatusChange(newStatus) {
    if (!currentSelectedTicket) return

    await onUpdateTicket({
      ...currentSelectedTicket,
      status: newStatus,
    })
  }

  // Search, filter and sort tickets
  const filteredTickets = tickets
    .filter((ticket) => {
      const matchesSearch = [
        ticket.id,
        ticket.customer,
        ticket.email,
        ticket.subject,
        ticket.category,
      ]
        .join(' ')
        .toLowerCase()
        .includes(search.toLowerCase())

      const matchesStatus =
        statusFilter === 'All' || ticket.status === statusFilter

      const matchesPriority =
        priorityFilter === 'All' || ticket.priority === priorityFilter

      return matchesSearch && matchesStatus && matchesPriority
    })
    .sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.createdAt) - new Date(a.createdAt)
      }

      if (sortBy === 'oldest') {
        return new Date(a.createdAt) - new Date(b.createdAt)
      }

      if (sortBy === 'priority') {
        return (
          (priorityOrder[b.priority] || 0) -
          (priorityOrder[a.priority] || 0)
        )
      }

      return 0
    })

  if (currentSelectedTicket) {
    return (
      <TicketDetails
        ticket={currentSelectedTicket}
        onBack={() => {
          setSelectedTicket(null)

          const nextParams = new URLSearchParams(searchParams)
          nextParams.delete('ticket')

          setSearchParams(nextParams, { replace: true })
        }}
        onUpdateStatus={handleStatusChange}
      />
    )
  }

  const statusStyles = {
    Open: 'bg-blue-50 text-blue-700',
    'In Progress': 'bg-amber-50 text-amber-700',
    Resolved: 'bg-emerald-50 text-emerald-700',
    Closed: 'bg-gray-100 text-gray-700',
  }

  const priorityStyles = {
    High: 'bg-red-50 text-red-600',
    Normal: 'bg-orange-50 text-orange-600',
    Low: 'bg-gray-100 text-gray-600',
    Pending: 'bg-gray-100 text-gray-500',
  }

  // Reset all filters
  const resetFilters = () => {
    setSearch('')
    setStatusFilter('All')
    setPriorityFilter('All')
    setSortBy('newest')
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

      {/* Search and Sorting */}
      <div className="flex flex-col gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tickets, customers..."
            className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>

        <div className="flex items-center gap-3">
          <ArrowUpDown size={17} className="text-gray-400" />

          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-blue-500"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="priority">Highest priority</option>
          </select>
        </div>
      </div>

      {/* Status Filters */}
      <div className="border-b border-gray-100 px-5 py-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
          Filter by status
        </p>

        <div className="flex flex-wrap gap-2">
          {statusFilters.map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                statusFilter === status
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Priority Filters */}
      <div className="flex flex-col gap-3 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
          Filter by priority
        </p>

        <div className="flex flex-wrap gap-2">
          {priorityFilters.map((priority) => (
            <button
              key={priority}
              onClick={() => setPriorityFilter(priority)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all duration-200 ${
                priorityFilter === priority
                  ? priority === 'High'
                    ? 'bg-red-600 text-white'
                    : priority === 'Normal'
                      ? 'bg-orange-500 text-white'
                      : priority === 'Low'
                        ? 'bg-gray-700 text-white'
                        : 'bg-blue-600 text-white'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
            >
              {priority}
            </button>
          ))}
        </div>
      </div>

      {/* Table Heading */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-6 py-5">
        <div>
          <h2 className="font-semibold text-gray-900">
            Recent Tickets
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Customer support requests and their current status
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
            {filteredTickets.length} Tickets
          </span>

          <button
            onClick={resetFilters}
            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
          >
            <RotateCcw size={14} />
            Reset
          </button>
        </div>
      </div>

      {/* Tickets Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
            <tr>
              <th className="px-6 py-4 font-semibold">Ticket</th>
              <th className="px-6 py-4 font-semibold">Customer</th>
              <th className="px-6 py-4 font-semibold">Category</th>
              <th className="px-6 py-4 font-semibold">Priority</th>
              <th className="px-6 py-4 font-semibold">Status</th>
              <th className="px-6 py-4 font-semibold">Date</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {filteredTickets.map((ticket) => (
              <tr
                key={ticket.id}
                onClick={() => setSelectedTicket(ticket)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    setSelectedTicket(ticket)
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`View ticket ${ticket.id}`}
                className="cursor-pointer transition-colors duration-200 hover:bg-blue-50/60 focus-visible:outline-2 focus-visible:outline-blue-500"
              >
                <td className="whitespace-nowrap px-6 py-5">
                  <span className="text-sm font-semibold text-blue-600">
                    {ticket.id}
                  </span>

                  <p className="mt-1 text-xs text-gray-500">
                    {ticket.subject}
                  </p>
                </td>

                <td className="whitespace-nowrap px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-600">
                      {ticket.initials}
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-800">
                        {ticket.customer}
                      </p>

                      <p className="text-xs text-gray-400">
                        {ticket.email}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="whitespace-nowrap px-6 py-5 text-sm text-gray-600">
                  {ticket.category}
                </td>

                <td className="whitespace-nowrap px-6 py-5">
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      priorityStyles[ticket.priority] ||
                      'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {ticket.priority}
                  </span>
                </td>

                <td className="whitespace-nowrap px-6 py-5">
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      statusStyles[ticket.status] ||
                      'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {ticket.status}
                  </span>
                </td>

                <td className="whitespace-nowrap px-6 py-5 text-xs text-gray-500">
                  {ticket.date}
                </td>
              </tr>
            ))}

            {filteredTickets.length === 0 && (
              <tr>
                <td colSpan="6" className="px-6 py-12 text-center">
                  <p className="text-sm font-semibold text-gray-700">
                    No tickets found
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    Try changing your search or filters.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default TicketTable
