
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

// Fetch existing tickets
export async function getTickets() {
  const response = await fetch(`${API_BASE_URL}/tickets`)

  if (!response.ok) {
    throw new Error('Failed to fetch tickets from the server.')
  }

  return await response.json()
}

// Create a new ticket
export async function createTicket(ticketData) {
  const response = await fetch(`${API_BASE_URL}/tickets`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(ticketData),
  })

  if (!response.ok) {
    throw new Error('Failed to create ticket.')
  }

  return await response.json()
}

// Update an existing ticket's status
export async function updateTicket(ticketId, newStatus) {
  const statusMap = {
    Open: 'open',
    'In Progress': 'in_progress',
    Resolved: 'resolved',
    Closed: 'closed',
  }

  const backendStatus = statusMap[newStatus]

  if (!backendStatus) {
    throw new Error('Invalid ticket status.')
  }

  const response = await fetch(
    `${API_BASE_URL}/tickets/${ticketId}`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        status: backendStatus,
      }),
    }
  )

  if (!response.ok) {
    throw new Error('Failed to update ticket status.')
  }

  return await response.json()
}


export async function getGmailEmails({
  maxResults = 5,
  query = 'subject:Support test',
} = {}) {
  const params = new URLSearchParams({
    max_results: String(maxResults),
    query,
  })

  const response = await fetch(
    `${API_BASE_URL}/gmail/emails?${params}`
  )

  if (!response.ok) {
    const errorData = await response.json().catch(() => null)

    throw new Error(
      errorData?.detail || 'Failed to fetch Gmail emails.'
    )
  }

  return await response.json()
}

export async function syncGmailEmails({
  maxResults = 5,
  query = 'subject:Support test',
} = {}) {
  const params = new URLSearchParams({
    max_results: String(maxResults),
    query,
  })

  const response = await fetch(
    `${API_BASE_URL}/gmail/sync?${params}`,
    {
      method: 'POST',
    }
  )

  if (!response.ok) {
    const errorData = await response.json().catch(() => null)

    throw new Error(
      errorData?.detail || 'Failed to sync Gmail emails.'
    )
  }

  return await response.json()
}