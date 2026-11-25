import { Link, NavLink } from 'react-router-dom'
import {
  IconBasket,
  IconBook,
  IconCalendar,
  IconChefHat,
  IconChevronRight,
  IconDashboard,
  IconSprout,
  IconUser,
} from './icons.jsx'
import { useData } from '../context/dataContext.js'
import { getInitials } from '../utils/text.js'

const buildPlanLinks = (shoppingBadge) => [
  { to: '/', label: 'Dashboard', icon: IconDashboard, end: true },
  { to: '/schedule', label: 'Meal schedule', icon: IconCalendar },
  { to: '/recipes', label: 'Recipes', icon: IconBook },
  {
    to: '/shopping-list',
    label: 'Shopping list',
    icon: IconBasket,
    badge: shoppingBadge,
  },
]

const manageLinks = [
  { to: '/ingredients', label: 'Ingredients', icon: IconSprout },
  { to: '/profile', label: 'Profile', icon: IconUser },
]

function SidebarLink({ item, onNavigate }) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
    >
      <Icon />
      <span>{item.label}</span>
      {item.badge > 0 && <span className="nav-badge">{item.badge}</span>}
    </NavLink>
  )
}

export default function Sidebar({ open, onNavigate }) {
  const { shoppingItems, profile } = useData()
  const planLinks = buildPlanLinks(
    shoppingItems.filter((item) => !item.checked).length,
  )
  const initials = getInitials(profile?.displayName)

  return (
    <aside className={`sidebar${open ? ' open' : ''}`}>
      <div className="brand">
        <div className="brand-mark">
          <IconChefHat size={22} />
        </div>
        <div className="brand-text">
          <span className="brand-name">Meal Organizer</span>
          <span className="brand-sub">Plan · Cook · Eat</span>
        </div>
      </div>

      <nav className="nav-group" aria-label="Planning">
        <span className="nav-label">Plan</span>
        {planLinks.map((item) => (
          <SidebarLink key={item.to} item={item} onNavigate={onNavigate} />
        ))}
      </nav>

      <nav className="nav-group" aria-label="Manage">
        <span className="nav-label">Manage</span>
        {manageLinks.map((item) => (
          <SidebarLink key={item.to} item={item} onNavigate={onNavigate} />
        ))}
      </nav>

      <div className="sidebar-footer">
        <Link to="/login" className="user-card" onClick={onNavigate}>
          <span className="avatar">{initials}</span>
          <span className="user-card-text">
            <span className="user-card-name">{profile?.displayName ?? 'Guest'}</span>
            <span className="user-card-sub">
              {profile?.email ?? 'Sign in with Google'}
            </span>
          </span>
          <IconChevronRight size={16} />
        </Link>
      </div>
    </aside>
  )
}
