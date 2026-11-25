import { Link, useLocation } from 'react-router-dom'
import { IconMenu, IconSearch } from './icons.jsx'
import { useData } from '../context/dataContext.js'
import { getInitials } from '../utils/text.js'

const titles = {
  '/': 'Dashboard',
  '/schedule': 'Meal schedule',
  '/recipes': 'Recipes',
  '/ingredients': 'Ingredients',
  '/shopping-list': 'Shopping list',
  '/profile': 'Profile',
}

export default function Topbar({ onMenuClick }) {
  const { pathname } = useLocation()
  const { profile } = useData()
  const title = titles[pathname] ?? 'Meal Organizer'

  return (
    <header className="topbar">
      <button
        type="button"
        className="icon-button menu-btn"
        onClick={onMenuClick}
        aria-label="Open navigation"
      >
        <IconMenu />
      </button>

      <span className="topbar-title">{title}</span>

      <label className="search">
        <IconSearch size={16} />
        <input type="search" placeholder="Search recipes, ingredients…" />
        <kbd>⌘K</kbd>
      </label>

      <div className="topbar-actions">
        <Link to="/profile" className="avatar avatar-sm" aria-label="Open profile">
          {getInitials(profile?.displayName)}
        </Link>
      </div>
    </header>
  )
}
