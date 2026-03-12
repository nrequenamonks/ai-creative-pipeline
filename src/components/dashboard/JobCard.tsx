import { timeAgo } from '../../utils/time'
import type { Job } from '../../types/job'

interface JobCardProps {
    job: Job
    onOpenModal: (jobId: string) => void
    onClone: (jobId: string) => string | null
}

// Run number from job ID tail for display
function runNum(id: string) {
    return id.slice(-5)
}

export default function JobCard({ job, onOpenModal, onClone }: JobCardProps) {
    return (
        <div
            className="bg-white rounded-[12px] overflow-hidden flex-shrink-0 transition-all duration-200 relative"
            style={{
                width: 296,
                boxShadow:
                    '0 0 0 0.5px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04), 0 2px 6px rgba(0,0,0,0.03)',
                cursor: 'default',
            }}
            onMouseEnter={(e) => {
                (e.currentTarget as HTMLDivElement).style.boxShadow =
                    '0 0 0 0.5px rgba(26,115,232,0.15), 0 2px 4px rgba(0,0,0,0.06), 0 4px 12px rgba(0,0,0,0.06)'
                    ; (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)'
            }}
            onMouseLeave={(e) => {
                (e.currentTarget as HTMLDivElement).style.boxShadow =
                    '0 0 0 0.5px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04), 0 2px 6px rgba(0,0,0,0.03)'
                    ; (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'
            }}
        >
            {/* ── Thumbnail area ── */}
            <div
                className="relative flex items-center justify-center overflow-hidden"
                style={{ height: 160, background: '#F0F2F5' }}
            >
                {/* Processing: thumbnail behind spinner if available */}
                {job.status === 'processing' && (
                    <>
                        {job.thumbnail && (
                            <img src={job.thumbnail} alt={job.campaignName} className="w-full h-full object-cover absolute inset-0" style={{ opacity: 0.35 }} />
                        )}
                        <div className="film-rail" />
                        <div className="flex flex-col items-center gap-3 relative">
                            <div className="slot-spinner" />
                        </div>
                    </>
                )}

                {job.status === 'completed' && (
                    <>
                        {job.thumbnail ? (
                            <img src={job.thumbnail} alt={job.campaignName} className="w-full h-full object-cover" />
                        ) : (
                            <div className="flex flex-col items-center gap-2" style={{ color: '#B4BACA' }}>
                                <span className="material-icons-round" style={{ fontSize: 36 }}>layers</span>
                                <span style={{ fontSize: 11, color: '#B4BACA' }}>Assets ready</span>
                            </div>
                        )}
                    </>
                )}

                {job.status === 'failed' && (
                    <div className="flex flex-col items-center gap-1.5 px-5 text-center">
                        <span className="material-icons-round" style={{ fontSize: 28, color: '#EA4335' }}>
                            warning_amber
                        </span>
                        <span style={{ fontSize: 12, fontWeight: 500, color: '#1A1D23' }}>Generation Failed</span>
                        {job.errorMessage && (
                            <span style={{ fontSize: 11, color: '#7C8399' }}>{job.errorMessage}</span>
                        )}
                    </div>
                )}
            </div>

            {/* ── Card body ── */}
            <div style={{ padding: '14px 16px 16px' }}>
                {/* Title row */}
                <div className="flex items-start justify-between gap-2 mb-1">
                    <h3
                        className="font-sans font-semibold text-[#1A1D23] leading-snug"
                        style={{ fontSize: 13.5, letterSpacing: '-0.01em' }}
                    >
                        {job.campaignName}
                    </h3>
                    {/* Dot status — not a pill */}
                    <span
                        className="inline-flex items-center gap-1 flex-shrink-0 mt-0.5"
                        style={{ fontSize: 11, color: '#7C8399' }}
                    >
                        <span
                            className="status-dot"
                            style={{
                                background:
                                    job.status === 'completed' ? '#34A853'
                                        : job.status === 'failed' ? '#EA4335'
                                            : '#1A73E8',
                            }}
                        />
                        {job.status === 'completed' ? 'Done' : job.status === 'failed' ? 'Failed' : 'Running'}
                    </span>
                </div>

                {/* Metadata — monospace for ID */}
                <p className="mb-3" style={{ fontSize: 11, color: '#B4BACA' }}>
                    <span className="font-data">#{runNum(job.id)}</span>
                    {' · '}
                    {job.status === 'completed'
                        ? `Completed ${timeAgo(job.completedAt!)}`
                        : `Started ${timeAgo(job.createdAt)}`}
                </p>

                {/* Progress bar + View Progress button — processing state */}
                {job.status === 'processing' && (
                    <div className="mb-1">
                        <div className="flex justify-between mb-1.5" style={{ fontSize: 11 }}>
                            <span style={{ color: '#7C8399' }}>{job.progressLabel ?? 'Generating assets…'}</span>
                            <span className="font-data font-medium" style={{ color: '#1A73E8' }}>
                                {job.progress ?? 0}%
                            </span>
                        </div>
                        <div
                            className="overflow-hidden"
                            style={{ height: 3, background: '#EEF3FD', borderRadius: 99 }}
                        >
                            <div
                                className="h-full transition-all duration-700"
                                style={{
                                    width: `${job.progress ?? 0}%`,
                                    background: 'linear-gradient(90deg, #1A73E8, #4285F4)',
                                    borderRadius: 99,
                                }}
                            />
                        </div>
                        <button
                            onClick={() => onOpenModal(job.id)}
                            className="w-full font-sans font-medium transition-colors duration-150 mt-3"
                            style={{
                                fontSize: 12,
                                padding: '7px 0',
                                borderRadius: 7,
                                background: '#EEF3FD',
                                color: '#1A73E8',
                                border: 'none',
                                cursor: 'pointer',
                            }}
                            onMouseEnter={(e) => ((e.target as HTMLButtonElement).style.background = '#E0EAFD')}
                            onMouseLeave={(e) => ((e.target as HTMLButtonElement).style.background = '#EEF3FD')}
                        >
                            View Progress
                        </button>
                    </div>
                )}

                {/* Actions */}
                {job.status === 'completed' && (
                    <div className="flex gap-2 mt-3">
                        <button
                            onClick={() => onOpenModal(job.id)}
                            className="flex-1 font-sans font-medium transition-colors duration-150"
                            style={{
                                fontSize: 12,
                                padding: '7px 0',
                                borderRadius: 7,
                                background: '#EEF3FD',
                                color: '#1A73E8',
                                border: 'none',
                                cursor: 'pointer',
                            }}
                            onMouseEnter={(e) => ((e.target as HTMLButtonElement).style.background = '#E0EAFD')}
                            onMouseLeave={(e) => ((e.target as HTMLButtonElement).style.background = '#EEF3FD')}
                        >
                            View Assets
                        </button>
                        <button
                            onClick={() => onClone(job.id)}
                            className="font-sans font-medium transition-colors duration-150"
                            style={{
                                fontSize: 12,
                                padding: '7px 12px',
                                borderRadius: 7,
                                background: 'transparent',
                                color: '#7C8399',
                                border: '0.5px solid rgba(0,0,0,0.10)',
                                cursor: 'pointer',
                            }}
                            onMouseEnter={(e) => ((e.target as HTMLButtonElement).style.background = '#F6F7F9')}
                            onMouseLeave={(e) => ((e.target as HTMLButtonElement).style.background = 'transparent')}
                        >
                            Clone
                        </button>
                    </div>
                )}

                {job.status === 'failed' && (
                    <button
                        onClick={() => onOpenModal(job.id)}
                        className="w-full font-sans font-medium transition-colors duration-150"
                        style={{
                            marginTop: 8,
                            fontSize: 12,
                            padding: '7px 0',
                            borderRadius: 7,
                            background: '#F6F7F9',
                            color: '#1A1D23',
                            border: '0.5px solid rgba(0,0,0,0.10)',
                            cursor: 'pointer',
                        }}
                    >
                        Review and Retry
                    </button>
                )}
            </div>
        </div>
    )
}
