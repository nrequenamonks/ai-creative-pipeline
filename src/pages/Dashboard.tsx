import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useJobStore } from '../store/jobStore'
import JobCard from '../components/dashboard/JobCard'
import EmptyState from '../components/dashboard/EmptyState'
import JobHistory from '../components/dashboard/JobHistory'
import JobModal from '../components/modal/JobModal'

type Tab = 'all' | 'active' | 'completed'

export default function Dashboard() {
    const { jobs, cloneJob } = useJobStore()
    const [activeTab, setActiveTab] = useState<Tab>('all')
    const [search, setSearch] = useState('')
    const [modalOpen, setModalOpen] = useState(false)
    const [editJobId, setEditJobId] = useState<string | undefined>(undefined)

    const hasProcessing = jobs.some((j) => j.status === 'processing')

    const filtered = jobs.filter((j) => {
        const matchesSearch = j.campaignName.toLowerCase().includes(search.toLowerCase())
        if (activeTab === 'active') return j.status === 'processing' && matchesSearch
        if (activeTab === 'completed') return j.status !== 'processing' && matchesSearch
        return matchesSearch
    })

    const activeRuns = filtered.filter((j) => j.status === 'processing')
    const historyRuns = filtered.filter((j) => j.status !== 'processing')

    function handleOpenModal(jobId?: string) {
        setEditJobId(jobId)
        setModalOpen(true)
    }

    return (
        <div className="min-h-screen" style={{ background: '#F6F7F9' }}>

            {/* ── Nav — same surface, 0.5px border ── */}
            <header
                className="sticky top-0 z-40"
                style={{
                    background: 'rgba(246,247,249,0.92)',
                    backdropFilter: 'blur(12px)',
                    borderBottom: '0.5px solid rgba(0,0,0,0.09)',
                }}
            >
                <div className="max-w-screen-xl mx-auto px-6 h-14 flex items-center gap-4">
                    {/* Logo */}
                    <div className="flex items-center gap-2.5 flex-shrink-0">
                        <div
                            className="w-7 h-7 rounded-[6px] flex items-center justify-center"
                            style={{ background: '#1A73E8' }}
                        >
                            <span className="material-icons-round text-white" style={{ fontSize: 15 }}>
                                auto_awesome
                            </span>
                        </div>
                        <span
                            className="font-sans font-semibold text-[#1A1D23] hidden sm:block"
                            style={{ fontSize: 14, letterSpacing: '-0.015em' }}
                        >
                            Ad Creative Dashboard
                        </span>
                    </div>

                    {/* Search — inset style (slightly darker) */}
                    <div className="flex-1 max-w-[260px] relative ml-2">
                        <span
                            className="material-icons-round absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                            style={{ fontSize: 16, color: '#B4BACA' }}
                        >
                            search
                        </span>
                        <input
                            type="text"
                            placeholder="Search assets..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={{
                                width: '100%',
                                paddingLeft: 34,
                                paddingRight: 12,
                                paddingTop: 6,
                                paddingBottom: 6,
                                fontSize: 13,
                                background: 'rgba(0,0,0,0.045)',
                                border: '0.5px solid rgba(0,0,0,0.09)',
                                borderRadius: 7,
                                color: '#1A1D23',
                                outline: 'none',
                            }}
                            onFocus={(e) => {
                                e.target.style.background = '#fff'
                                e.target.style.border = '0.5px solid #1A73E8'
                                e.target.style.boxShadow = '0 0 0 3px rgba(26,115,232,0.12)'
                            }}
                            onBlur={(e) => {
                                e.target.style.background = 'rgba(0,0,0,0.045)'
                                e.target.style.border = '0.5px solid rgba(0,0,0,0.09)'
                                e.target.style.boxShadow = 'none'
                            }}
                        />
                    </div>

                    <div className="flex-1" />

                    <button
                        onClick={() => handleOpenModal()}
                        className="btn-primary"
                        style={{ fontSize: 13, padding: '7px 16px' }}
                    >
                        <span className="material-icons-round" style={{ fontSize: 15 }}>add</span>
                        Generate New Asset
                    </button>

                    <Link to="/" className="btn-ghost hidden md:inline-flex" style={{ fontSize: 13 }}>
                        Back to Home
                    </Link>
                </div>
            </header>

            <div className="max-w-screen-xl mx-auto px-6 py-8">

                {/* ── Tab bar ── */}
                <div
                    className="flex gap-0 mb-8 w-fit"
                    style={{
                        background: 'rgba(0,0,0,0.05)',
                        borderRadius: 8,
                        padding: 3,
                    }}
                >
                    {(['all', 'active', 'completed'] as Tab[]).map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className="font-sans font-medium capitalize transition-all duration-150"
                            style={{
                                fontSize: 13,
                                padding: '5px 14px',
                                borderRadius: 6,
                                border: 'none',
                                cursor: 'pointer',
                                background: activeTab === tab ? '#fff' : 'transparent',
                                color: activeTab === tab ? '#1A1D23' : '#7C8399',
                                boxShadow: activeTab === tab
                                    ? '0 0 0 0.5px rgba(0,0,0,0.09), 0 1px 2px rgba(0,0,0,0.06)'
                                    : 'none',
                            }}
                        >
                            {tab === 'all' ? 'All Jobs' : tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </button>
                    ))}
                </div>

                {/* ── Active Runs ── */}
                {activeRuns.length > 0 && (
                    <section className="mb-10 animate-enter">
                        <div className="flex items-center justify-between mb-4">
                            <h2
                                className="font-sans font-semibold text-[#1A1D23]"
                                style={{ fontSize: 18, letterSpacing: '-0.02em' }}
                            >
                                Active Runs
                            </h2>
                            {/* Dot + count — not a pill */}
                            <span className="inline-flex items-center gap-1.5" style={{ fontSize: 12, color: '#7C8399' }}>
                                <span
                                    className="status-dot"
                                    style={{ background: '#1A73E8', animation: 'pulse 2s ease-in-out infinite' }}
                                />
                                {activeRuns.length} ongoing
                            </span>
                        </div>
                        <div className="flex gap-4 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
                            {activeRuns.map((job) => (
                                <JobCard key={job.id} job={job} onOpenModal={handleOpenModal} onClone={cloneJob} />
                            ))}
                        </div>
                    </section>
                )}

                {/* ── Empty state ── */}
                {activeRuns.length === 0 && !hasProcessing && (
                    <div className="mb-10 animate-enter">
                        <EmptyState onStart={() => handleOpenModal()} />
                    </div>
                )}

                {/* ── History ── */}
                <JobHistory jobs={historyRuns} onView={handleOpenModal} />
            </div>

            {modalOpen && (
                <JobModal
                    jobId={editJobId}
                    onClose={() => { setModalOpen(false); setEditJobId(undefined) }}
                />
            )}

            <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
        </div>
    )
}
