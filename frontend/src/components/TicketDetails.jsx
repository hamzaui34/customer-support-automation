
import { useState } from 'react'

import {
  ArrowLeft,
  CalendarDays,
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
} from 'lucide-react'

function TicketDetails({ ticket, onBack, onUpdateStatus }) {
  const [isUpdating, setIsUpdating] = useState(false)
  const [updateError, setUpdateError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  if (!ticket) return null

  const statusStyles = {
    Open: 'bg-blue-50 text-blue-700',
    'In Progress': 'bg-amber-50 text-amber-700',
    Resolved: 'bg-emerald-50 text-emerald-700',
    Closed: 'bg-gray-100 text-gray-700',
  }

  // Save the selected status through the backend
  async function handleStatusChange(newStatus) {
    if (newStatus === ticket.status) return

    try {
      setIsUpdating(true)
      setUpdateError('')
      setSuccessMessage('')

      await onUpdateStatus(newStatus)

      setSuccessMessage('Ticket status updated successfully.')
    } catch (error) {
      console.error('Error updating ticket status:', error)
      setUpdateError(
        error.message || 'Unable to update ticket status.'
      )
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <main className="min-w-0 flex-1 bg-[#F8FAFC] p-8">

      {/* Header */}
      <div className="mb-8">
        <button
          onClick={onBack}
          className="mb-5 flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-blue-600"
        >
          <ArrowLeft size={17} />
          Back to tickets
        </button>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-medium text-blue-600">
              Support Management / Ticket Details
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              {ticket.id}
            </h1>

            <p className="mt-2 text-lg font-semibold text-gray-700">
              {ticket.subject}
            </p>
          </div>

          <span
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              statusStyles[ticket.status] || 'bg-gray-100 text-gray-700'
            }`}
          >
            {ticket.status}
          </span>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* Customer Information */}
        <section className="space-y-6">

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm xl:col-span-2">
            <h2 className="mb-5 font-semibold text-gray-900">
              Customer Information
            </h2>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 font-bold text-indigo-600">
                {ticket.initials}
              </div>

              <div>
                <p className="font-semibold text-gray-900">
                  {ticket.customer}
                </p>

                <p className="text-sm text-gray-500">
                  {ticket.email}
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3 border-t border-gray-100 pt-5 text-sm text-gray-500">
              <CalendarDays size={17} />
              <span>Created: {ticket.date}</span>
            </div>
          </div>

          {/* Customer Message */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 font-semibold text-gray-900">
              Customer Message
            </h2>

            <p className="text-sm leading-7 text-gray-600">
              {ticket.message || ticket.subject}
            </p>
          </div>

          {/* Manage Ticket */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-4">
              <h2 className="font-semibold text-gray-900">
                Manage Ticket
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Change the current status of this support request.
              </p>
            </div>

            <label
              htmlFor="ticket-status"
              className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-400"
            >
              Update status
            </label>

            <select
              id="ticket-status"
              value={ticket.status}
              disabled={isUpdating}
              onChange={(event) =>
                handleStatusChange(event.target.value)
              }
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60 sm:max-w-sm"
            >
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Closed">Closed</option>
            </select>

            {isUpdating && (
              <p className="mt-3 text-sm text-blue-600">
                Saving status...
              </p>
            )}

            {successMessage && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                <p className="text-sm font-medium text-emerald-700">
                  {successMessage}
                </p>
              </div>
            )}

            {updateError && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                <p className="text-sm font-medium text-red-700">
                  {updateError}
                </p>
              </div>
            )}

            <p className="mt-3 text-xs text-gray-400">
              Changes are saved to the database.
            </p>
          </div>
        </section>

        {/* AI Analysis */}
        <section className="space-y-6">

          <div className="rounded-2xl border border-violet-100 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-2">
              <BrainCircuit className="text-violet-600" size={21} />

              <h2 className="font-semibold text-gray-900">
                AI Analysis
              </h2>
            </div>

            <div className="space-y-5">

              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
                  Category
                </p>

                <p className="text-sm font-semibold text-gray-800">
                  {ticket.category}
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
                  Urgency
                </p>

                <div className="flex items-center gap-2">
                  <AlertTriangle size={17} className="text-red-500" />

                  <p className="text-sm font-semibold text-gray-800">
                    {ticket.priority}
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
                  AI Summary
                </p>

                <p className="text-sm leading-6 text-gray-600">
                  {ticket.summary ||
                    'AI summary will appear here after backend integration.'}
                </p>
              </div>

              <div className="border-t border-gray-100 pt-5">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                    AI Confidence
                  </p>

                  <span className="text-sm font-bold text-violet-600">
                    {typeof ticket.confidence === 'number'
                      ? `${(ticket.confidence * 100).toFixed(0)}%`
                      : 'Pending'}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-violet-600 transition-all"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(0, (ticket.confidence || 0) * 100)
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={19} className="text-emerald-600" />

              <p className="text-sm font-semibold text-gray-800">
                AI Processing
              </p>
            </div>

            <p className="mt-2 text-xs leading-5 text-gray-500">
              AI classification and analysis will be populated from the ticket record.
            </p>
          </div>

        </section>
      </div>
    </main>
  )
}

export default TicketDetails
