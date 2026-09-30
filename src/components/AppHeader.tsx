import { Link } from 'react-router-dom'
import type { UserProfile } from '../types/user'

type AppHeaderProps = {
  user: UserProfile | null
  onLogout: () => void
}

export function AppHeader({ user, onLogout }: AppHeaderProps) {

  const displayName = user
    ? `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() ||
    user.username ||
    user.email
    : ''

  return (
    <section className="topbar">
      <div>
        <p className="eyebrow">Fraktal</p>
        <h1>Platforma kursowa</h1>
      </div>

      {user && (
        <div className="user-box">
          <span>
            {displayName}
          </span>
          <small>{user.role === 'ROLE_ADMIN' ? 'Admin' : 'Student'}</small>
          <div className="header-actions">
            <Link to="/dashboard">Panel</Link>
            <Link to="/courses">Kursy</Link>
            <Link to="/orders">Zakupy</Link>
            {user.role === 'ROLE_ADMIN' && <Link to="/admin/courses">Admin</Link>}
            {user.role === 'ROLE_ADMIN' && <Link to="/admin/orders">Sprzedaz</Link>}
            {user.role === 'ROLE_ADMIN' && <Link to="/admin/users">Uzytkownicy</Link>}
          </div>
          <button type="button" onClick={onLogout}>
            Wyloguj
          </button>
        </div>
      )}
    </section>
  )
}
