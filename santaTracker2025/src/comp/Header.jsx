import React, { useState } from 'react'

const Header = () => {
    const [open, setOpen] = useState(false);

    return (
        <>
            <div className="navbar">
                <div className="logo">🎄 Kamran's 2025 Santa Tracker</div>

                <div className="hamburger" onClick={() => setOpen(!open)}>
                    ☰
                </div>

                <nav className="nav-menu desktop-only">
                    <a href="/">Home</a>
                    <a href="/map">Map</a>
                    <a href="/about">About</a>
                </nav>
            </div>

            {/* Mobile Sidebar */}
            <nav className={`mobile-sidebar ${open ? "open" : ""}`}>
                <a href="/">Map</a>
                <a href="/statistics">Statistics</a>
                <a href="/info">Project Info</a>
            </nav>
        </>
    )
}

export default Header
