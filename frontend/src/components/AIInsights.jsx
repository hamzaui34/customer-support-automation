
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'

import {
  BrainCircuit,
  ChartNoAxesCombined,
  Ticket,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Sparkles,
} from 'lucide-react'

const CATEGORY_COLORS = [
  '#6366F1',
  '#0EA5E9',
  '#F59E0B',
  '#10B981',
  '#A855F7',
]

function AIInsights({ tickets }) {
  // Calculate category distribution
  const categoryNames = [
    'Billing',
    'Account Access',
    'Technical Bug',
    'Feature Request',
    'Other',
  ]

  const categoryData = categoryNames.map((category) => ({
    name: category,
    value: tickets.filter(
      (ticket) => ticket.category === category
    ).length,
  }))

  // Calculate priority distribution
  const priorityData = ['High', 'Normal', 'Low'].map((priority) => ({
    name: priority,
    tickets: tickets.filter(
      (ticket) => ticket.priority === priority
    ).length,
  }))

  // Calculate ticket status distribution
  const statusData = ['Open', 'In Progress', 'Resolved'].map((status) => ({
    name: status,
    tickets: tickets.filter(
      (ticket) => ticket.status === status
    ).length,
  }))

  // Summary statistics
  const totalTickets = tickets.length

  const highPriority = tickets.filter(
    (ticket) => ticket.priority === 'High'
  ).length

  const resolvedTickets = tickets.filter(
    (ticket) => ticket.status === 'Resolved'
  ).length

  const resolutionRate = totalTickets
    ? Math.round((resolvedTickets / totalTickets) * 100)
    : 0

  const summaryCards = [
    {
      title: 'Total Analyzed Tickets',
      value: totalTickets,
      description: 'Tickets currently available',
      icon: Ticket,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'High Priority',
      value: highPriority,
      description: 'Tickets requiring attention',
      icon: AlertTriangle,
      color: 'bg-red-50 text-red-600',
    },
    {
      title: 'Resolved Tickets',
      value: resolvedTickets,
      description: 'Successfully completed',
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      title: 'Resolution Rate',
      value: `${resolutionRate}%`,
      description: 'Resolved out of all tickets',
      icon: ChartNoAxesCombined,
      color: 'bg-violet-50 text-violet-600',
    },
  ]

  return (
    <main className="min-w-0 flex-1 bg-[#F8FAFC] p-5 sm:p-8">

      {/* Page Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-violet-600">
            <Sparkles size={16} />
            AI Performance Center
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            AI Insights
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Understand ticket patterns, priorities and support performance.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-violet-100 bg-white px-4 py-3 shadow-sm">
          <BrainCircuit size={19} className="text-violet-600" />

          <span className="text-sm font-semibold text-gray-700">
            Analytics Overview
          </span>
        </div>
      </div>

      {/* Summary Cards */}
      <section className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon

          return (
            <div
              key={card.title}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {card.title}
                  </p>

                  <h2 className="mt-3 text-3xl font-bold text-gray-900">
                    {card.value}
                  </h2>
                </div>

                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.color}`}>
                  <Icon size={23} />
                </div>
              </div>

              <p className="mt-4 text-xs text-gray-400">
                {card.description}
              </p>
            </div>
          )
        })}
      </section>

      {/* Category and Priority Charts */}
      <section className="mb-6 grid grid-cols-1 gap-6 xl:grid-cols-2">

        {/* Category Distribution */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-900">
              Ticket Categories
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Distribution of support requests by category.
            </p>
          </div>

          {totalTickets > 0 ? (
            <div className="flex flex-col items-center gap-6 sm:flex-row">
              <div className="h-64 w-full sm:w-1/2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData.filter((item) => item.value > 0)}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={95}
                      paddingAngle={3}
                    >
                      {categoryData
                        .filter((item) => item.value > 0)
                        .map((item) => (
                          <Cell
                            key={item.name}
                            fill={CATEGORY_COLORS[categoryNames.indexOf(item.name)]}
                          />
                        ))}
                    </Pie>

                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="w-full space-y-4 sm:w-1/2">
                {categoryData.map((item, index) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: CATEGORY_COLORS[index] }}
                      />

                      <span className="text-sm text-gray-600">
                        {item.name}
                      </span>
                    </div>

                    <span className="text-sm font-bold text-gray-900">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center text-sm text-gray-400">
              No ticket data available yet.
            </div>
          )}
        </div>

        {/* Priority Distribution */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-900">
              Priority Analysis
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Number of tickets across each priority level.
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={priorityData}
                margin={{ top: 10, right: 10, left: -15, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E5E7EB"
                />

                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#6B7280', fontSize: 12 }}
                />

                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#9CA3AF', fontSize: 12 }}
                />

                <Tooltip />

                <Bar
                  dataKey="tickets"
                  name="Tickets"
                  fill="#6366F1"
                  radius={[8, 8, 0, 0]}
                  barSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Status Analysis */}
      <section className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-900">
            Ticket Status Breakdown
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Current distribution of tickets by their workflow status.
          </p>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={statusData}
              margin={{ top: 10, right: 15, left: -15, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E5E7EB"
              />

              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#6B7280', fontSize: 12 }}
              />

              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#9CA3AF', fontSize: 12 }}
              />

              <Tooltip />

              <Bar
                dataKey="tickets"
                name="Tickets"
                fill="#0EA5E9"
                radius={[8, 8, 0, 0]}
                barSize={60}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* AI Analysis Status */}
      <section className="overflow-hidden rounded-2xl border border-violet-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-start">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
            <BrainCircuit size={25} />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-gray-900">
                AI Analysis
              </h2>

              <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                Backend integration pending
              </span>
            </div>

            <p className="mt-2 text-sm leading-6 text-gray-600">
              Our AI backend already supports ticket classification,
              urgency detection, automatic summaries and confidence scores.
              We'll connect these real results here in the next integration
              stage.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-gray-50 p-4">
                <Sparkles size={18} className="mb-2 text-violet-600" />
                <p className="text-sm font-semibold text-gray-800">
                  AI Summaries
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Understand customer issues quickly.
                </p>
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                <AlertTriangle size={18} className="mb-2 text-orange-600" />
                <p className="text-sm font-semibold text-gray-800">
                  Urgency Detection
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Identify tickets requiring attention.
                </p>
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                <ChartNoAxesCombined size={18} className="mb-2 text-blue-600" />
                <p className="text-sm font-semibold text-gray-800">
                  Confidence Scores
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Review the AI classification confidence.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

    </main>
  )
}

export default AIInsights
