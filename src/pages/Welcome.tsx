import { useNavigate } from 'react-router-dom'
import { useEffect, useRef } from 'react'

const features = [
    { icon: 'description', label: 'Brief Analysis', sub: 'Parse creative intent' },
    { icon: 'palette', label: 'Style Genesis', sub: 'Visual direction' },
    { icon: 'auto_fix_high', label: 'Asset Creation', sub: 'Generate at scale' },
    { icon: 'verified', label: 'Final QA', sub: 'Review and approve' },
]

export default function Welcome() {
    const navigate = useNavigate()
    const stripRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    const cards = stripRef.current?.querySelectorAll<HTMLElement>('.feat-card')
                    cards?.forEach((card, i) => {
                        setTimeout(() => card.classList.add('is-visible'), i * 70)
                    })
                }
            },
            { threshold: 0.15 },
        )
        if (stripRef.current) observer.observe(stripRef.current)
        return () => observer.disconnect()
    }, [])

    return (
        <div className="min-h-screen bg-[#F6F7F9] flex flex-col">
            {/* Navbar — same surface as page, border only */}
            <nav
                className="fixed top-0 inset-x-0 z-50 h-14 flex items-center px-6 md:px-10"
                style={{
                    background: 'rgba(246,247,249,0.85)',
                    backdropFilter: 'blur(12px)',
                    borderBottom: '0.5px solid rgba(0,0,0,0.08)',
                }}
            >
                <div className="flex items-center gap-2.5 flex-1">
                    {/* Logo mark — a compact geometric diamond */}
                    <div
                        className="w-7 h-7 rounded-[6px] flex items-center justify-center"
                        style={{ background: '#1A73E8' }}
                    >
                        <span className="material-icons-round text-white" style={{ fontSize: 15 }}>
                            auto_awesome
                        </span>
                    </div>
                    <span
                        className="font-sans font-semibold text-[#1A1D23] tracking-tight"
                        style={{ fontSize: 14, letterSpacing: '-0.015em' }}
                    >
                        Creative Pipeline
                    </span>
                </div>
            </nav>

            {/* Hero — full viewport */}
            <main className="flex-1 flex flex-col items-center justify-center pt-14 min-h-screen px-6 text-center">
                {/* Eyebrow — very restrained */}
                <div
                    className="animate-enter inline-flex items-center gap-2 mb-10"
                    style={{ animationDelay: '0ms' }}
                >
                    <span
                        className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.12em] uppercase"
                        style={{
                            color: '#7C8399',
                            border: '0.5px solid rgba(0,0,0,0.10)',
                            borderRadius: 20,
                            padding: '5px 12px',
                            background: 'rgba(255,255,255,0.7)',
                        }}
                    >
                        <span
                            className="w-1.5 h-1.5 rounded-full bg-[#1A73E8]"
                            style={{ animation: 'pulse 2s ease-in-out infinite' }}
                        />
                        AI-Powered Creative Workflow
                    </span>
                </div>

                {/* H1 — tightly tracked, weight contrast between lines */}
                <h1
                    className="animate-enter font-sans text-[#1A1D23] leading-[1.05] mb-6"
                    style={{
                        fontSize: 'clamp(42px, 7vw, 72px)',
                        fontWeight: 700,
                        letterSpacing: '-0.03em',
                        animationDelay: '80ms',
                    }}
                >
                    Agentic Creative<br />
                    <span style={{ color: '#1A73E8' }}>Pipeline</span>
                </h1>

                <p
                    className="animate-enter text-[#4A5061] max-w-md mb-10 leading-relaxed"
                    style={{ fontSize: 17, animationDelay: '160ms' }}
                >
                    Transform creative briefs into production-ready assets.
                    Four intelligent checkpoints. One seamless workflow.
                </p>

                {/* CTA row */}
                <div
                    className="animate-enter flex flex-wrap gap-3 justify-center mb-24"
                    style={{ animationDelay: '240ms' }}
                >
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="btn-primary"
                        style={{ padding: '12px 28px', fontSize: 15, borderRadius: 8 }}
                    >
                        Start Creating
                        <span className="material-icons-round" style={{ fontSize: 18 }}>arrow_forward</span>
                    </button>
                </div>

                {/*
          Feature strip — cards float off the canvas.
          Each card has precise internal structure, not generic icon-text.
        */}
                <div ref={stripRef} className="w-full max-w-3xl">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {features.map((f, i) => (
                            <div
                                key={f.label}
                                className="feat-card opacity-0 translate-y-4 transition-all duration-500"
                                style={{ transitionDelay: `${i * 70}ms` }}
                            >
                                <div
                                    className="bg-white rounded-[10px] p-4 text-left cursor-default
                             transition-all duration-200 hover:-translate-y-0.5"
                                    style={{
                                        boxShadow:
                                            '0 0 0 0.5px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04), 0 2px 6px rgba(0,0,0,0.03)',
                                    }}
                                >
                                    <div
                                        className="w-8 h-8 rounded-[7px] flex items-center justify-center mb-3"
                                        style={{ background: '#EEF3FD' }}
                                    >
                                        <span
                                            className="material-icons-round"
                                            style={{ fontSize: 18, color: '#1A73E8' }}
                                        >
                                            {f.icon}
                                        </span>
                                    </div>
                                    <p
                                        className="font-sans font-semibold text-[#1A1D23] mb-0.5"
                                        style={{ fontSize: 13 }}
                                    >
                                        {f.label}
                                    </p>
                                    <p style={{ fontSize: 11, color: '#7C8399' }}>{f.sub}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </main>

            <footer
                className="py-5 text-center"
                style={{ fontSize: 11, color: '#B4BACA', borderTop: '0.5px solid rgba(0,0,0,0.07)' }}
            >
                © 2024 Creative Pipeline · Built for the future of creative production
            </footer>

            <style>{`
        .feat-card.is-visible {
          opacity: 1 !important;
          transform: translateY(0) !important;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
        </div>
    )
}
