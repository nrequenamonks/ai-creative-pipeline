import { timeAgo } from '../../utils/time'
import type { Job } from '../../types/job'

interface JobHistoryProps {
    jobs: Job[]
    onView: (jobId: string) => void
}

export default function JobHistory({ jobs, onView }: JobHistoryProps) {
    if (jobs.length === 0) return null

    return (
        <div className="mt-10 animate-enter" style={{ animationDelay: '80ms' }}>
            <div className="flex items-center justify-between mb-4">
                <h2
                    className="font-sans font-semibold text-[#1A1D23]"
                    style={{ fontSize: 18, letterSpacing: '-0.02em' }}
                >
                    History
                </h2>
                <button className="btn-ghost" style={{ fontSize: 12 }}>
                    View archive
                </button>
            </div>

            <div
                className="bg-white rounded-[12px] overflow-hidden"
                style={{
                    boxShadow:
                        '0 0 0 0.5px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04), 0 2px 6px rgba(0,0,0,0.03)',
                }}
            >
                {/* Header row */}
                <div
                    className="grid grid-cols-4 gap-4 px-5 py-3"
                    style={{ borderBottom: '0.5px solid rgba(0,0,0,0.07)', background: '#FAFBFC' }}
                >
                    {['Asset Name', 'Status', 'Created', 'Actions'].map((h, i) => (
                        <span
                            key={h}
                            className="font-sans font-semibold uppercase tracking-wider"
                            style={{
                                fontSize: 10.5,
                                color: '#B4BACA',
                                letterSpacing: '0.08em',
                                textAlign: i === 3 ? 'right' : 'left',
                            }}
                        >
                            {h}
                        </span>
                    ))}
                </div>

                {jobs.map((job, i) => (
                    <div
                        key={job.id}
                        className="grid grid-cols-4 gap-4 px-5 py-3.5 items-center transition-colors duration-100"
                        style={{
                            borderBottom: i < jobs.length - 1 ? '0.5px solid rgba(0,0,0,0.06)' : 'none',
                            cursor: 'default',
                        }}
                        onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.background = '#F9FAFB')}
                        onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.background = 'transparent')}
                    >
                        {/* Name */}
                        <div className="flex items-center gap-2.5">
                            <div
                                className="w-6 h-6 rounded-[5px] flex items-center justify-center flex-shrink-0"
                                style={{ background: '#EEF3FD' }}
                            >
                                <span className="material-icons-round" style={{ fontSize: 13, color: '#1A73E8' }}>
                                    layers
                                </span>
                            </div>
                            <span
                                className="font-sans font-medium text-[#1A1D23] truncate"
                                style={{ fontSize: 13 }}
                            >
                                {job.campaignName}
                            </span>
                        </div>

                        {/* Status — dot + word only */}
                        <span className="inline-flex items-center gap-1.5" style={{ fontSize: 12 }}>
                            <span
                                className="status-dot"
                                style={{
                                    background:
                                        job.status === 'completed' ? '#34A853'
                                            : job.status === 'failed' ? '#EA4335'
                                                : '#1A73E8',
                                }}
                            />
                            <span
                                style={{
                                    color:
                                        job.status === 'completed' ? '#34A853'
                                            : job.status === 'failed' ? '#EA4335'
                                                : '#1A73E8',
                                    fontWeight: 500,
                                }}
                            >
                                {job.status === 'completed' ? 'Success' : job.status === 'failed' ? 'Failed' : 'Running'}
                            </span>
                        </span>

                        {/* Created */}
                        <span style={{ fontSize: 12, color: '#7C8399' }}>{timeAgo(job.createdAt)}</span>

                        {/* Actions */}
                        <div className="flex justify-end">
                            <button
                                onClick={() => onView(job.id)}
                                className="btn-ghost"
                                style={{ padding: '4px 6px', borderRadius: 6 }}
                                aria-label="More options"
                            >
                                <span className="material-icons-round" style={{ fontSize: 16 }}>more_horiz</span>
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
