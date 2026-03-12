import { Link, useLocation } from 'react-router-dom'

export default function Navbar() {
    const location = useLocation()
    const isDashboard = location.pathname === '/dashboard'

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 h-14 bg-white/90 backdrop-blur-sm border-b border-border flex items-center px-6">
            <div className="flex items-center gap-2 flex-1">
                {/* Logo */}
                <div className="w-8 h-8 bg-google-blue rounded-lg flex items-center justify-center">
                    <span className="material-icons-round text-white text-lg">auto_awesome</span>
                </div>
                <span className="font-sans font-semibold text-text-primary text-base tracking-tight">
                    Creative Pipeline
                </span>
            </div>

            <div className="flex items-center gap-3">
                {isDashboard ? (
                    <Link to="/" className="btn-ghost text-sm">
                        <span className="material-icons-round text-base">arrow_back</span>
                        Back to Home
                    </Link>
                ) : (
                    <>
                        <Link to="/dashboard" className="btn-ghost text-sm">Dashboard</Link>
                        <Link to="/dashboard" className="btn-primary text-sm py-2">
                            <span className="material-icons-round text-base">auto_awesome</span>
                            Start Creating
                        </Link>
                    </>
                )}
            </div>
        </nav>
    )
}
