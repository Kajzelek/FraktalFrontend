import { useEffect, useState } from 'react'
import { apiRequest } from '../api/client'
import type { LoginForm } from '../types/auth'

/**
 * Przyciski „Zaloguj jako…” dla kont z DevDataSeeder.
 * Ładowane tylko w trybie deweloperskim (npm run dev), więc nie trafiają do buildu produkcyjnego.
 * Lista kont pochodzi z backendu (GET /api/auth/dev-accounts, tylko profil dev), więc nie trzeba jej tu przepisywać.
 */
type DevAccount = {
  email: string
  password: string
  name: string
  role: string
  description: string
}

type DevQuickLoginProps = {
  disabled: boolean
  onLogin: (form: LoginForm) => Promise<void>
}

export default function DevQuickLogin({ disabled, onLogin }: DevQuickLoginProps) {
  const [accounts, setAccounts] = useState<DevAccount[] | null>(null)
  const [unavailable, setUnavailable] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    apiRequest<DevAccount[]>('/api/auth/dev-accounts', '')
      .then(setAccounts)
      .catch(() => setUnavailable(true))
  }, [])

  async function loginAs(account: DevAccount) {
    setError('')
    try {
      await onLogin({ email: account.email, password: account.password })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się zalogować.')
    }
  }

  return (
    <div className="dev-quick-login">
      <p className="dev-quick-login-title">Tryb deweloperski: szybkie logowanie</p>
      {unavailable && (
        <p className="dev-quick-login-note">
          Nie udało się pobrać kont testowych. Uruchom backend z profilem dev.
        </p>
      )}
      {accounts && (
        <div className="dev-quick-login-list">
          {accounts.map((account) => (
            <button
              key={account.email}
              type="button"
              className="dev-quick-login-button"
              disabled={disabled}
              onClick={() => void loginAs(account)}
              title={account.description}
            >
              <span className="dev-quick-login-role">{account.role === 'ROLE_ADMIN' ? 'Admin' : 'Uczeń'}</span>
              <span className="dev-quick-login-email">{account.email}</span>
              <span className="dev-quick-login-desc">{account.description}</span>
            </button>
          ))}
        </div>
      )}
      {error && <p className="dev-quick-login-error">{error}</p>}
    </div>
  )
}
