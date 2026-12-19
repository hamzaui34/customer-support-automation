
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
    Settings as SettingsIcon,
    SlidersHorizontal,
    BrainCircuit,
    Server,
    Mail,
    Ticket,
    Bell,
    ShieldCheck,
    Save,
    RotateCcw,
    Check,
    Info,
    LockKeyhole,
    Database,
    Activity,
    RefreshCw,
} from 'lucide-react'
import {
    getGmailEmails,
    syncGmailEmails,
} from '../services/TicketService.js'

const sections = [
    { id: 'general', label: 'General', icon: SlidersHorizontal },
    { id: 'ai', label: 'AI Configuration', icon: BrainCircuit },
    { id: 'integrations', label: 'Integrations', icon: Server },
    { id: 'tickets', label: 'Ticket Management', icon: Ticket },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: ShieldCheck },
]

const initialSettings = {
    language: 'English',
    timezone: 'Asia/Karachi',
    dateFormat: 'MMM DD, YYYY',
    defaultPriority: 'Normal',
    defaultStatus: 'Open',
    confidenceThreshold: 0.7,
    emailNotifications: true,
    highPriorityAlerts: true,
    ticketUpdates: true,
    aiAlerts: true,
    weeklyReport: false,
}

function SectionHeading({ title, description }) {
    return (
        <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
            <p className="mt-1 text-sm leading-6 text-gray-500">{description}</p>
        </div>
    )
}

function SettingRow({ title, description, children }) {
    return (
        <div className="flex flex-col gap-4 border-b border-gray-100 py-5 last:border-b-0 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
                <h3 className="text-sm font-medium text-gray-800">{title}</h3>
                <p className="mt-1 max-w-xl text-xs leading-5 text-gray-500">
                    {description}
                </p>
            </div>
            <div className="w-full shrink-0 sm:w-64">{children}</div>
        </div>
    )
}

function StatusRow({ title, description, status = 'Not verified', icon: Icon }) {
    return (
        <div className="flex flex-col gap-3 border-b border-gray-100 py-5 last:border-b-0 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-50 text-gray-500">
                    <Icon size={17} />
                </div>
                <div>
                    <h3 className="text-sm font-medium text-gray-800">{title}</h3>
                    <p className="mt-1 text-xs leading-5 text-gray-500">{description}</p>
                </div>
            </div>
            <span className="w-fit rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-medium text-gray-600">
                {status}
            </span>
        </div>
    )
}

function Toggle({ checked, onChange, label }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            onClick={() => onChange(!checked)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${checked ? 'bg-blue-600' : 'bg-gray-300'
                }`}
        >
            <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'
                    }`}
            />
        </button>
    )
}

function Settings() {
    const [searchParams, setSearchParams] = useSearchParams()

    const [activeSection, setActiveSection] = useState(() => {
        const requestedSection = searchParams.get('section')

        return sections.some(
            (section) => section.id === requestedSection
        )
            ? requestedSection
            : 'general'
    })

    useEffect(() => {
        const requestedSection = searchParams.get('section')

        const validSection = sections.find(
            (section) => section.id === requestedSection
        )

        setActiveSection(validSection ? validSection.id : 'general')
    }, [searchParams])
    const [settings, setSettings] = useState(initialSettings)
    const [savedMessage, setSavedMessage] = useState('')
    const [gmailEmails, setGmailEmails] = useState([])
    const [gmailLoading, setGmailLoading] = useState(false)
    const [gmailSyncing, setGmailSyncing] = useState(false)
    const [gmailError, setGmailError] = useState('')
    const [gmailMessage, setGmailMessage] = useState('')

    const updateSetting = (name, value) => {
        setSettings((current) => ({
            ...current,
            [name]: value,
        }))
        setSavedMessage('')
    }

    const handleFetchGmail = async () => {
        setGmailLoading(true)
        setGmailError('')
        setGmailMessage('')

        try {
            const emails = await getGmailEmails({
                maxResults: 5,
            })

            setGmailEmails(emails)

            setGmailMessage(
                `${emails.length} Gmail email(s) retrieved successfully.`
            )
        } catch (error) {
            setGmailError(error.message)
        } finally {
            setGmailLoading(false)
        }
    }

    const handleSyncGmail = async () => {
        setGmailSyncing(true)
        setGmailError('')
        setGmailMessage('')

        try {
            const tickets = await syncGmailEmails({
                maxResults: 5,
            })

            setGmailMessage(
                `${tickets.length} new ticket(s) created from Gmail.`
            )
        } catch (error) {
            setGmailError(error.message)
        } finally {
            setGmailSyncing(false)
        }
    }


    const handleSave = () => {
        setSavedMessage(
            'Your changes are applied in this session. Persistent settings will be enabled during backend integration.'
        )
    }

    const handleReset = () => {
        setSettings(initialSettings)
        setSavedMessage('Settings have been reset to their initial values for this session.')
    }

    const selectClass =
        'w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10'

    const inputClass =
        'w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-600 outline-none'

    const active = sections.find((section) => section.id === activeSection)

    return (
        <main className="min-w-0 flex-1 bg-[#F8FAFC] p-5 sm:p-8">

            {/* Page Header */}
            <div className="mb-8">
                <div className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-500">
                    <SettingsIcon size={16} />
                    Workspace
                    <span className="text-gray-300">/</span>
                    Settings
                </div>

                <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                    Settings
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    Manage your application preferences, AI configuration and integrations.
                </p>
            </div>

            {/* Settings Layout */}
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">

                {/* Section Navigation */}
                <aside className="rounded-xl border border-gray-200 bg-white p-2 shadow-sm">
                    <p className="px-3 pb-3 pt-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Settings Menu
                    </p>

                    <nav className="flex gap-1 overflow-x-auto lg:flex-col">
                        {sections.map((section) => {
                            const Icon = section.icon
                            const isActive = activeSection === section.id

                            return (
                                <button
                                    key={section.id}
                                    onClick={() => {
                                        setActiveSection(section.id)
                                        setSavedMessage('')

                                        const nextParams = new URLSearchParams(searchParams)
                                        nextParams.set('section', section.id)

                                        setSearchParams(nextParams)
                                    }}
                                    className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition lg:w-full ${isActive
                                        ? 'bg-blue-50 text-blue-700'
                                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                        }`}
                                >
                                    <Icon size={17} />
                                    {section.label}
                                </button>
                            )
                        })}
                    </nav>
                </aside>

                {/* Settings Content */}
                <section className="min-w-0">

                    {/* Section Title */}
                    <div className="mb-4 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600">
                            {active && <active.icon size={19} />}
                        </div>

                        <div>
                            <h2 className="font-semibold text-gray-900">
                                {active?.label}
                            </h2>
                            <p className="text-xs text-gray-500">
                                Configure {active?.label.toLowerCase()} preferences.
                            </p>
                        </div>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white px-5 shadow-sm sm:px-6">

                        {/* GENERAL */}
                        {activeSection === 'general' && (
                            <div className="py-6">
                                <SectionHeading
                                    title="General Preferences"
                                    description="Configure the basic preferences used throughout your workspace."
                                />

                                <SettingRow
                                    title="Application name"
                                    description="The name displayed throughout the support workspace."
                                >
                                    <input
                                        className={inputClass}
                                        value="Aegis Support"
                                        readOnly
                                    />
                                </SettingRow>

                                <SettingRow
                                    title="Language"
                                    description="Choose the language used for the application interface."
                                >
                                    <select
                                        className={selectClass}
                                        value={settings.language}
                                        onChange={(e) => updateSetting('language', e.target.value)}
                                    >
                                        <option>English</option>
                                    </select>
                                </SettingRow>

                                <SettingRow
                                    title="Timezone"
                                    description="Used when displaying dates and times in the workspace."
                                >
                                    <select
                                        className={selectClass}
                                        value={settings.timezone}
                                        onChange={(e) => updateSetting('timezone', e.target.value)}
                                    >
                                        <option value="Asia/Karachi">Pakistan Standard Time (UTC+05:00)</option>
                                        <option value="UTC">Coordinated Universal Time (UTC)</option>
                                        <option value="Asia/Dubai">Gulf Standard Time (UTC+04:00)</option>
                                        <option value="Europe/London">London</option>
                                        <option value="America/New_York">Eastern Time</option>
                                    </select>
                                </SettingRow>

                                <SettingRow
                                    title="Date format"
                                    description="Choose how dates appear in ticket lists and reports."
                                >
                                    <select
                                        className={selectClass}
                                        value={settings.dateFormat}
                                        onChange={(e) => updateSetting('dateFormat', e.target.value)}
                                    >
                                        <option value="MMM DD, YYYY">Dec 14, 2026</option>
                                        <option value="DD/MM/YYYY">14/12/2026</option>
                                        <option value="YYYY-MM-DD">2026-12-14</option>
                                    </select>
                                </SettingRow>
                            </div>
                        )}

                        {/* AI CONFIGURATION */}
                        {activeSection === 'ai' && (
                            <div className="py-6">
                                <SectionHeading
                                    title="AI Configuration"
                                    description="Review the AI provider and configure the confidence preference for future backend integration."
                                />

                                <StatusRow
                                    title="AI provider"
                                    description="The provider configured in the existing backend."
                                    status="Groq"
                                    icon={BrainCircuit}
                                />

                                <StatusRow
                                    title="AI model"
                                    description="Model identifier used by the ticket classification agent."
                                    status="gpt-oss-120b"
                                    icon={Activity}
                                />

                                <SettingRow
                                    title="Confidence threshold"
                                    description="Preferred minimum confidence level for flagging uncertain AI classifications. This preference is not yet enforced by the backend."
                                >
                                    <div>
                                        <div className="mb-2 flex items-center justify-between">
                                            <span className="text-xs text-gray-500">Minimum confidence</span>
                                            <span className="text-sm font-semibold text-gray-800">
                                                {Math.round(settings.confidenceThreshold * 100)}%
                                            </span>
                                        </div>

                                        <input
                                            type="range"
                                            min="0.5"
                                            max="1"
                                            step="0.05"
                                            value={settings.confidenceThreshold}
                                            onChange={(e) =>
                                                updateSetting('confidenceThreshold', Number(e.target.value))
                                            }
                                            className="w-full accent-blue-600"
                                        />
                                        <div className="mt-1 flex justify-between text-xs text-gray-400">
                                            <span>50%</span>
                                            <span>100%</span>
                                        </div>
                                    </div>
                                </SettingRow>

                                <div className="mt-5 rounded-lg border border-blue-100 bg-blue-50/60 p-4">
                                    <div className="flex gap-3">
                                        <Info size={18} className="mt-0.5 shrink-0 text-blue-600" />
                                        <p className="text-xs leading-5 text-blue-800">
                                            AI summaries, category predictions, urgency detection and confidence scores are generated by the backend agent. Provider credentials are intentionally not displayed here.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* INTEGRATIONS */}
                        {activeSection === 'integrations' && (
                            <div className="py-6">
                                <SectionHeading
                                    title="Integrations & Connections"
                                    description="Review the services used by your support automation system. Live connection checks will be added during API integration."
                                />

                                <StatusRow
                                    title="Backend API"
                                    description="FastAPI service responsible for ticket operations and AI processing."
                                    status="Frontend connection pending"
                                    icon={Server}
                                />

                                <StatusRow
                                    title="PostgreSQL database"
                                    description="Database used to store tickets and AI analysis results."
                                    status="Backend managed"
                                    icon={Database}
                                />


                                <div className="border-b border-gray-100 py-5">
                                    <div className="flex items-start gap-3">
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                                            <Mail size={17} />
                                        </div>

                                        <div>
                                            <h3 className="text-sm font-medium text-gray-800">
                                                Gmail integration
                                            </h3>
                                            <p className="mt-1 text-xs leading-5 text-gray-500">
                                                Retrieve customer emails and process them into support tickets using AI.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-5 flex flex-wrap gap-3">
                                        <button
                                            type="button"
                                            onClick={handleFetchGmail}
                                            disabled={gmailLoading || gmailSyncing}
                                            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            <RefreshCw size={15} className={gmailLoading ? 'animate-spin' : ''} />
                                            {gmailLoading ? 'Fetching...' : 'Fetch Emails'}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={handleSyncGmail}
                                            disabled={gmailLoading || gmailSyncing}
                                            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            <RefreshCw size={15} className={gmailSyncing ? 'animate-spin' : ''} />
                                            {gmailSyncing ? 'Syncing...' : 'Sync & Create Tickets'}
                                        </button>
                                    </div>

                                    {gmailError && (
                                        <p className="mt-4 rounded-lg border border-red-100 bg-red-50 p-3 text-xs text-red-700">
                                            {gmailError}
                                        </p>
                                    )}

                                    {gmailMessage && (
                                        <p className="mt-4 rounded-lg border border-green-100 bg-green-50 p-3 text-xs text-green-700">
                                            {gmailMessage}
                                        </p>
                                    )}

                                    {gmailEmails.length > 0 && (
                                        <div className="mt-5">
                                            <h4 className="mb-3 text-sm font-semibold text-gray-800">
                                                Retrieved Emails ({gmailEmails.length})
                                            </h4>

                                            <div className="space-y-3">
                                                {gmailEmails.map((email) => (
                                                    <div
                                                        key={email.message_id}
                                                        className="rounded-lg border border-gray-200 bg-gray-50 p-4"
                                                    >
                                                        <p className="text-sm font-medium text-gray-800">
                                                            {email.subject || 'No subject'}
                                                        </p>

                                                        <p className="mt-1 text-xs text-gray-500">
                                                            From: {email.sender || 'Unknown sender'}
                                                        </p>

                                                        <p className="mt-1 text-xs text-gray-500">
                                                            Received: {email.received_at || 'Unknown date'}
                                                        </p>

                                                        <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                                                            {email.body || 'No message content'}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>


                                <div className="mt-5 rounded-lg border border-amber-100 bg-amber-50/60 p-4">
                                    <div className="flex gap-3">
                                        <Info size={18} className="mt-0.5 shrink-0 text-amber-600" />
                                        <p className="text-xs leading-5 text-amber-800">
                                            These are implementation indicators, not live health checks. We will retrieve actual connection status from backend health endpoints later.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TICKET MANAGEMENT */}
                        {activeSection === 'tickets' && (
                            <div className="py-6">
                                <SectionHeading
                                    title="Ticket Management"
                                    description="Set default values for newly created support tickets."
                                />

                                <SettingRow
                                    title="Default ticket status"
                                    description="Initial status assigned when a new ticket is created."
                                >
                                    <select
                                        className={selectClass}
                                        value={settings.defaultStatus}
                                        onChange={(e) => updateSetting('defaultStatus', e.target.value)}
                                    >
                                        <option>Open</option>
                                        <option>In Progress</option>
                                    </select>
                                </SettingRow>

                                <SettingRow
                                    title="Default ticket priority"
                                    description="Initial priority assigned to manually created tickets."
                                >
                                    <select
                                        className={selectClass}
                                        value={settings.defaultPriority}
                                        onChange={(e) => updateSetting('defaultPriority', e.target.value)}
                                    >
                                        <option>Low</option>
                                        <option>Normal</option>
                                        <option>High</option>
                                    </select>
                                </SettingRow>

                                <div className="mt-5 rounded-lg border border-gray-200 bg-gray-50 p-4">
                                    <p className="text-sm font-medium text-gray-800">
                                        Supported ticket categories
                                    </p>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {[
                                            'Billing',
                                            'Account Access',
                                            'Technical Bug',
                                            'Feature Request',
                                            'Other',
                                        ].map((category) => (
                                            <span
                                                key={category}
                                                className="rounded-md border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600"
                                            >
                                                {category}
                                            </span>
                                        ))}
                                    </div>
                                    <p className="mt-3 text-xs text-gray-500">
                                        These categories match the current AI classification workflow.
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* NOTIFICATIONS */}
                        {activeSection === 'notifications' && (
                            <div className="py-6">
                                <SectionHeading
                                    title="Notification Preferences"
                                    description="Choose which application events you would like to receive notifications about."
                                />

                                {[
                                    {
                                        key: 'emailNotifications',
                                        title: 'Email notifications',
                                        description: 'Receive notification emails when supported by the backend.',
                                    },
                                    {
                                        key: 'highPriorityAlerts',
                                        title: 'High-priority ticket alerts',
                                        description: 'Get notified when a high-priority support ticket is detected.',
                                    },
                                    {
                                        key: 'ticketUpdates',
                                        title: 'Ticket status updates',
                                        description: 'Receive alerts when ticket statuses change.',
                                    },
                                    {
                                        key: 'aiAlerts',
                                        title: 'AI processing alerts',
                                        description: 'Get notified about AI processing issues and failures.',
                                    },
                                    {
                                        key: 'weeklyReport',
                                        title: 'Weekly summary',
                                        description: 'Enable a preference for a weekly support activity report.',
                                    },
                                ].map((item) => (
                                    <div
                                        key={item.key}
                                        className="flex items-center justify-between gap-4 border-b border-gray-100 py-5 last:border-b-0"
                                    >
                                        <div>
                                            <h3 className="text-sm font-medium text-gray-800">
                                                {item.title}
                                            </h3>
                                            <p className="mt-1 text-xs leading-5 text-gray-500">
                                                {item.description}
                                            </p>
                                        </div>

                                        <Toggle
                                            checked={settings[item.key]}
                                            onChange={(value) => updateSetting(item.key, value)}
                                            label={item.title}
                                        />
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* SECURITY */}
                        {activeSection === 'security' && (
                            <div className="py-6">
                                <SectionHeading
                                    title="Security & Privacy"
                                    description="Review important security practices and credential handling for this application."
                                />

                                <StatusRow
                                    title="Credential protection"
                                    description="API keys, database credentials and OAuth tokens should remain on the backend."
                                    status="Required practice"
                                    icon={LockKeyhole}
                                />

                                <StatusRow
                                    title="Database access"
                                    description="Database connections are managed by the backend service."
                                    status="Backend managed"
                                    icon={Database}
                                />

                                <StatusRow
                                    title="Gmail authorization"
                                    description="Gmail access is handled through the backend OAuth integration."
                                    status="Backend managed"
                                    icon={Mail}
                                />

                                <StatusRow
                                    title="Session management"
                                    description="User authentication, session expiry and access controls have not yet been implemented in this frontend."
                                    status="Not implemented"
                                    icon={ShieldCheck}
                                />

                                <div className="mt-5 rounded-lg border border-emerald-100 bg-emerald-50/60 p-4">
                                    <div className="flex gap-3">
                                        <ShieldCheck size={18} className="mt-0.5 shrink-0 text-emerald-700" />
                                        <p className="text-xs leading-5 text-emerald-800">
                                            Never place API keys, database passwords, OAuth tokens or other private credentials in frontend source code or browser-visible settings.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Save Actions */}
                    <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <button
                            onClick={handleReset}
                            className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 hover:text-gray-900"
                        >
                            <RotateCcw size={15} />
                            Reset all preferences
                        </button>

                        <button
                            onClick={handleSave}
                            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                        >
                            <Save size={16} />
                            Save preferences
                        </button>
                    </div>

                    {/* Feedback */}
                    {savedMessage && (
                        <div className="mt-4 flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3">
                            <Check size={17} className="mt-0.5 shrink-0 text-blue-600" />
                            <p className="text-xs leading-5 text-blue-800">
                                {savedMessage}
                            </p>
                        </div>
                    )}
                </section>
            </div>

            {/* Footer Information */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 pt-5 text-xs text-gray-400">
                <span>Aegis Support · Application Settings</span>
                <span>Configuration changes are currently session-only.</span>
            </div>
        </main>
    )
}

export default Settings
