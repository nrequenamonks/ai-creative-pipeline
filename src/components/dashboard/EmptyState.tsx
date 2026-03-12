interface EmptyStateProps {
    onStart: () => void
}

export default function EmptyState({ onStart }: EmptyStateProps) {
    return (
        <div
            className="flex flex-col items-center justify-center py-16 px-6 text-center rounded-[12px] max-w-[480px] mx-auto"
            style={{
                background: 'rgba(0,0,0,0.02)',
                border: '1px dashed rgba(0,0,0,0.09)',
            }}
        >
            {/* Illustration — layered icon composition */}
            <div className="relative mb-6">
                <div
                    className="w-16 h-16 rounded-[14px] flex items-center justify-center"
                    style={{ background: '#EEF3FD' }}
                >
                    <span className="material-icons-round" style={{ fontSize: 32, color: '#1A73E8' }}>
                        photo_library
                    </span>
                </div>
                <div
                    className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center"
                    style={{
                        background: '#fff',
                        boxShadow: '0 0 0 0.5px rgba(0,0,0,0.10), 0 1px 3px rgba(0,0,0,0.08)',
                    }}
                >
                    <span className="material-icons-round" style={{ fontSize: 13, color: '#1A73E8' }}>add</span>
                </div>
            </div>

            <h3
                className="font-sans font-semibold text-[#1A1D23] mb-2"
                style={{ fontSize: 16, letterSpacing: '-0.015em' }}
            >
                No active runs
            </h3>
            <p
                className="mb-8 max-w-[260px] leading-relaxed"
                style={{ fontSize: 13, color: '#7C8399', lineHeight: 1.55 }}
            >
                Use our AI tools to create high-performing creative assets in seconds.
            </p>

            <button onClick={onStart} className="btn-primary" style={{ fontSize: 13 }}>
                <span className="material-icons-round" style={{ fontSize: 15 }}>auto_awesome</span>
                Start Generating
            </button>
        </div>
    )
}
