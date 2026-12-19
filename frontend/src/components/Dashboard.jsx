
import { Inbox, Clock3, CheckCircle2, AlertTriangle } from 'lucide-react'
import Header from './Header'
import StatsCard from './StatsCard'

function Dashboard({ tickets }) {
  // Calculate statistics from the shared ticket data
  const totalTickets = tickets.length

  const openTickets = tickets.filter(
    (ticket) => ticket.status === 'Open'
  ).length

  const resolvedTickets = tickets.filter(
    (ticket) => ticket.status === 'Resolved'
  ).length

  const highUrgencyTickets = tickets.filter(
    (ticket) => ticket.priority === 'High'
  ).length

  const stats = [
    {
      title: 'Total Tickets',
      value: totalTickets,
      description: 'All support requests',
      icon: Inbox,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Open Tickets',
      value: openTickets,
      description: 'Awaiting attention',
      icon: Clock3,
      color: 'bg-orange-50 text-orange-600',
    },
    {
      title: 'Resolved Tickets',
      value: resolvedTickets,
      description: 'Successfully completed',
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      title: 'High Urgency',
      value: highUrgencyTickets,
      description: 'Requires attention',
      icon: AlertTriangle,
      color: 'bg-red-50 text-red-600',
    },
  ]

  return (
    <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">

      <Header tickets={tickets} />

      <section className="mb-8">
        <h2 className="text-xl font-semibold text-gray-800">
          Welcome back, Admin
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Here's what's happening with your support operations today.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatsCard key={stat.title} {...stat} />
        ))}
      </section>

    </main>
  )
}

export default Dashboard
