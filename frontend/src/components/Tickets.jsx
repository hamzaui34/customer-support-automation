
import { useState } from 'react'
import { Plus, X, UserRound, Mail, Tag, MessageSquare } from 'lucide-react'
import TicketTable from './TicketTable'

const initialFormData = {
  customer: '',
  email: '',
  subject: '',
  message: '',
  category: 'Account Access',
  priority: 'Normal',
}

function Tickets({ tickets, onCreateTicket, onUpdateTicket }) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [formData, setFormData] = useState(initialFormData)
  const [isCreating, setIsCreating] = useState(false)
  const [createError, setCreateError] = useState('')

  // Handle form input changes
  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }))
  }

  // Create a ticket through our backend API
  const handleCreateTicket = async (event) => {
    event.preventDefault()

    try {
      setIsCreating(true)
      setCreateError('')

      await onCreateTicket({
        subject: formData.subject.trim(),
        message: formData.message.trim(),
        email: formData.email.trim(),
      })

      setSuccessMessage('Your ticket was saved successfully.')
      setFormData(initialFormData)
      setIsModalOpen(false)
    } catch (error) {
      console.error('Error creating ticket:', error)
      setCreateError(error.message || 'Unable to create ticket.')
    } finally {
      setIsCreating(false)
    }
  }

  // Status updates will be connected to the backend separately
  const handleUpdateTicket = (updatedTicket) => {
    console.log(
      'Ticket update will be connected to the backend in a later step:',
      updatedTicket
    )
  }

  return (
    <main className="min-w-0 flex-1 bg-[#F8FAFC] p-8">

      {/* Page Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-medium text-blue-600">
            Support Management
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Tickets
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage, track and resolve customer support requests.
          </p>
        </div>

        <button
          onClick={() => {
            setSuccessMessage('')
            setCreateError('')
            setIsModalOpen(true)
          }}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
        >
          <Plus size={18} />
          New Ticket
        </button>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
          <p className="text-sm font-medium text-emerald-700">
            {successMessage}
          </p>

          <button
            onClick={() => setSuccessMessage('')}
            className="rounded-lg p-1 text-emerald-600 transition hover:bg-emerald-100"
            aria-label="Dismiss success message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Ticket Table */}
      <TicketTable
        tickets={tickets}
        onUpdateTicket={onUpdateTicket}
      />

      {/* New Ticket Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isCreating) {
              setIsModalOpen(false)
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-100 bg-white p-6 shadow-2xl">

            {/* Modal Header */}
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Create New Ticket
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Add a new customer support request.
                </p>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                disabled={isCreating}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {/* Ticket Form */}
            <form onSubmit={handleCreateTicket} className="space-y-5">

              {/* Customer Information */}
              <div>
                <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-800">
                  <UserRound size={17} className="text-blue-600" />
                  Customer Information
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="customer" className="mb-2 block text-xs font-semibold text-gray-600">
                      Customer Name
                    </label>

                    <input
                      id="customer"
                      type="text"
                      name="customer"
                      value={formData.customer}
                      onChange={handleChange}
                      placeholder="Enter customer name"
                      required
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="mb-2 flex items-center gap-2 text-xs font-semibold text-gray-600">
                      <Mail size={14} />
                      Email Address
                    </label>

                    <input
                      id="email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="customer@example.com"
                      required
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>
                </div>
              </div>

              {/* Ticket Information */}
              <div className="border-t border-gray-100 pt-5">
                <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-800">
                  <MessageSquare size={17} className="text-blue-600" />
                  Ticket Information
                </h3>

                <div className="space-y-4">
                  <div>
                    <label htmlFor="subject" className="mb-2 block text-xs font-semibold text-gray-600">
                      Subject
                    </label>

                    <input
                      id="subject"
                      type="text"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      placeholder="Briefly describe the issue"
                      minLength={5}
                      maxLength={150}
                      required
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>

                  <div>
                    <label htmlFor="message" className="mb-2 block text-xs font-semibold text-gray-600">
                      Customer Message
                    </label>

                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Describe the customer's problem..."
                      rows={4}
                      minLength={10}
                      required
                      className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="category" className="mb-2 flex items-center gap-2 text-xs font-semibold text-gray-600">
                        <Tag size={14} />
                        Category
                      </label>

                      <select
                        id="category"
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500"
                      >
                        <option>Account Access</option>
                        <option>Billing</option>
                        <option>Technical Bug</option>
                        <option>Feature Request</option>
                        <option>Other</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="priority" className="mb-2 block text-xs font-semibold text-gray-600">
                        Priority
                      </label>

                      <select
                        id="priority"
                        name="priority"
                        value={formData.priority}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500"
                      >
                        <option>Low</option>
                        <option>Normal</option>
                        <option>High</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* API Error Message */}
              {createError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                  <p className="text-sm font-medium text-red-700">
                    {createError}
                  </p>
                </div>
              )}

              {/* Form Actions */}
              <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isCreating}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isCreating}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isCreating ? (
                    'Saving...'
                  ) : (
                    <>
                      <Plus size={17} />
                      Create Ticket
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  )
}

export default Tickets
