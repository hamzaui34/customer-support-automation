
import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import AIInsights from './components/AIInsights'
import Settings from './components/Settings'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import Tickets from './components/Tickets'

import {
  getTickets,
  createTicket,
  updateTicket,
} from './services/ticketService'

// Convert backend status into frontend format
function formatStatus(status) {
  const statusMap = {
    open: 'Open',
    in_progress: 'In Progress',
    resolved: 'Resolved',
    closed: 'Closed',
  }

  return statusMap[status] || status
}

// Convert backend AI category into readable text
function formatCategory(category) {
  if (!category) return 'Pending'

  const categoryMap = {
    account_access: 'Account Access',
    technical_bug: 'Technical Bug',
    feature_request: 'Feature Request',
    billing: 'Billing',
    other: 'Other',
  }

  return categoryMap[category] || category
}

// Convert backend ticket into frontend format
function formatTicket(ticket) {
  const emailName = ticket.email.split('@')[0]

  return {
    backendId: ticket.id,
    id: `#TKT-${ticket.id}`,
    customer: ticket.email,
    email: ticket.email,
    subject: ticket.subject,
    message: ticket.message,
    category: formatCategory(ticket.ai_category),
    priority: ticket.ai_urgency
      ? ticket.ai_urgency.charAt(0).toUpperCase() +
        ticket.ai_urgency.slice(1)
      : 'Pending',
    status: formatStatus(ticket.status),
    date: new Date(ticket.created_at).toLocaleDateString(
      'en-US',
      {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }
    ),
    createdAt: ticket.created_at,
    initials: emailName.slice(0, 2).toUpperCase(),
    summary: ticket.ai_summary,
    confidence: ticket.ai_confidence,
  }
}

function App() {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Load tickets from the backend
  useEffect(() => {
    async function loadTickets() {
      try {
        setLoading(true)
        setError(null)

        const data = await getTickets()
        setTickets(data.map(formatTicket))
      } catch (err) {
        console.error('Error loading tickets:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadTickets()
  }, [])

  // Create a new ticket
  async function handleCreateTicket(ticketData) {
    const createdTicket = await createTicket(ticketData)
    const formattedTicket = formatTicket(createdTicket)

    setTickets((currentTickets) => [
      formattedTicket,
      ...currentTickets,
    ])

    return createdTicket
  }

  // Update an existing ticket's status
  async function handleUpdateTicket(updatedTicket) {
    const updatedBackendTicket = await updateTicket(
      updatedTicket.backendId,
      updatedTicket.status
    )

    const formattedTicket = formatTicket(updatedBackendTicket)

    setTickets((currentTickets) =>
      currentTickets.map((ticket) =>
        ticket.backendId === formattedTicket.backendId
          ? formattedTicket
          : ticket
      )
    )

    return formattedTicket
  }

  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-[#F8F9FC]">
        <Sidebar />

        {loading ? (
          <main className="flex flex-1 items-center justify-center">
            <p className="text-gray-500">Loading tickets...</p>
          </main>
        ) : error ? (
          <main className="flex flex-1 items-center justify-center p-8">
            <div className="text-center">
              <h2 className="text-lg font-semibold text-gray-800">
                Unable to load tickets
              </h2>

              <p className="mt-2 text-sm text-red-500">
                {error}
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Check that FastAPI is running and try refreshing the page.
              </p>
            </div>
          </main>
        ) : (
          <Routes>
            <Route
              path="/"
              element={<Dashboard tickets={tickets} />}
            />

            <Route
              path="/tickets"
              element={
                <Tickets
                  tickets={tickets}
                  onCreateTicket={handleCreateTicket}
                  onUpdateTicket={handleUpdateTicket}
                />
              }
            />

            <Route
              path="/ai-insights"
              element={<AIInsights tickets={tickets} />}
            />

            <Route
              path="/settings"
              element={<Settings />}
            />
          </Routes>
        )}
      </div>
    </BrowserRouter>
  )
}

export default App
