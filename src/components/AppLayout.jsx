import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

export function AppLayout({ topBarTitle, sidebar, topBarActions, children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setIsSidebarOpen(false)
  }, [location.pathname])

  return (
    <div className="app-layout">
      <header className="app-topbar">
        <button
          type="button"
          className="app-mobile-menu-btn"
          onClick={() => setIsSidebarOpen((v) => !v)}
          aria-label="Toggle sidebar menu"
        >
          ☰
        </button>
        <Link to="/" className="topbar-logo">Street Food POS</Link>
        <h1 className="topbar-title">{topBarTitle}</h1>
        {topBarActions && <div className="topbar-actions">{topBarActions}</div>}
      </header>
      {isSidebarOpen && <div className="app-sidebar-backdrop" onClick={() => setIsSidebarOpen(false)} />}
      <aside
        className={`app-sidebar ${isSidebarOpen ? 'open' : ''}`}
        onClick={(e) => {
          if (e.target.closest('.sidebar-link')) setIsSidebarOpen(false)
        }}
      >
        {sidebar}
      </aside>
      <main className="app-main">
        {children}
      </main>
    </div>
  )
}
