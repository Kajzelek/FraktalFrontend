import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import type { UserProfile } from '../types/user'
import { Logo } from './Logo'

type AppHeaderProps = {
  user: UserProfile | null
  onLogout: () => void
}

const studentLinks = [
  { to: '/dashboard', label: 'Panel' },
  { to: '/courses', label: 'Kursy' },
  { to: '/orders', label: 'Zakupy' },
]

const guestLinks = [
  { to: '/courses', label: 'Kursy' },
  { to: '/#jak-to-dziala', label: 'Jak to działa' },
  { to: '/#faq', label: 'FAQ' },
]

const adminLinks = [
  { to: '/admin/courses', label: 'Kursy' },
  { to: '/admin/orders', label: 'Sprzedaż' },
  { to: '/admin/users', label: 'Użytkownicy' },
]

export function AppHeader({ user, onLogout }: AppHeaderProps) {
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const isAdmin = user?.role === 'ROLE_ADMIN'
  const inAdminArea = location.pathname.startsWith('/admin')

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname, location.hash])

  const displayName = user
    ? `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || user.username || user.email
    : ''

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Logo to={user ? '/dashboard' : '/'} />

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="menu-toggle-bars" aria-hidden="true" />
          <span className="visually-hidden">Menu</span>
        </button>

        <div className={menuOpen ? 'header-menu open' : 'header-menu'} id="main-navigation">
          {user ? (
            <>
              <nav className="main-nav" aria-label="Nawigacja główna">
                {studentLinks.map((link) => (
                  <NavLink key={link.to} to={link.to} className="nav-link">
                    {link.label}
                  </NavLink>
                ))}
                {isAdmin && (
                  <NavLink
                    to="/admin/courses"
                    className={() => (inAdminArea ? 'nav-link nav-link-admin active' : 'nav-link nav-link-admin')}
                  >
                    Administracja
                  </NavLink>
                )}
              </nav>

              <div className="user-menu">
                <span className="avatar" aria-hidden="true">
                  {getInitials(displayName)}
                </span>
                <span className="user-menu-name">
                  {displayName}
                  <small>{isAdmin ? 'Administrator' : 'Uczeń'}</small>
                </span>
                <button type="button" className="ghost-button" onClick={onLogout}>
                  Wyloguj
                </button>
              </div>
            </>
          ) : (
            <>
              <nav className="main-nav" aria-label="Nawigacja główna">
                {guestLinks.map((link) =>
                  link.to.includes('#') ? (
                    <Link key={link.to} to={link.to} className="nav-link">
                      {link.label}
                    </Link>
                  ) : (
                    <NavLink key={link.to} to={link.to} className="nav-link">
                      {link.label}
                    </NavLink>
                  ),
                )}
              </nav>

              <div className="guest-actions">
                <Link to="/login" className="button-link secondary-link">
                  Zaloguj się
                </Link>
                <Link to="/register" className="button-link accent-link">
                  Załóż konto
                </Link>
              </div>
            </>
          )}
        </div>
      </div>

      {isAdmin && inAdminArea && (
        <div className="admin-subnav">
          <div className="admin-subnav-inner">
            <span className="admin-subnav-label">Administracja</span>
            <nav aria-label="Nawigacja administracji">
              {adminLinks.map((link) => (
                <NavLink key={link.to} to={link.to} className="subnav-link">
                  {link.label}
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
      )}
    </header>
  )
}

function getInitials(name: string) {
  const parts = name.split(/[\s@._-]+/).filter(Boolean)
  const initials = parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '')
  return initials.join('') || '?'
}
