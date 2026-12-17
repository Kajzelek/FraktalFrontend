import { Outlet } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { AppFooter } from './AppFooter'
import { AppHeader } from './AppHeader'

export function AppLayout() {
  const { user, logout, error } = useAuth()

  return (
    <div className="site">
      <AppHeader user={user} onLogout={logout} />
      <main className="app-shell">
        {error && <div className="alert">{error}</div>}
        <Outlet />
      </main>
      <AppFooter />
    </div>
  )
}
