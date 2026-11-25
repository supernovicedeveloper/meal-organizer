import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar.jsx'
import Topbar from '../components/Topbar.jsx'
import { useData } from '../context/dataContext.js'

export default function AppLayout() {
  const [navOpen, setNavOpen] = useState(false)
  const { error } = useData()

  // Close the mobile drawer with Escape.
  useEffect(() => {
    if (!navOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setNavOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [navOpen])

  return (
    <div className="app-shell">
      <Sidebar open={navOpen} onNavigate={() => setNavOpen(false)} />
      <button
        type="button"
        className={`sidebar-backdrop${navOpen ? ' show' : ''}`}
        aria-label="Close navigation"
        tabIndex={navOpen ? 0 : -1}
        onClick={() => setNavOpen(false)}
      />
      <div className="app-main">
        <Topbar onMenuClick={() => setNavOpen(true)} />
        {error && (
          <p className="notice" role="alert">
            Couldn&apos;t reach the data service: {error}. Start it with <code>npm run dev</code>.
          </p>
        )}
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
