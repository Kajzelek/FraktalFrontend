import { AuthShowcase } from './AuthShowcase'
import type { FormEvent, ReactNode } from 'react'
import type { LoginForm } from '../types/auth'
import { Link, useLocation } from 'react-router-dom'

type LoginPanelProps = {
  form: LoginForm
  loading: boolean
  onFormChange: (form: LoginForm) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  extra?: ReactNode
}

export function LoginPanel({ form, loading, onFormChange, onSubmit, extra }: LoginPanelProps) {
  const location = useLocation()
  return (
    <div className="auth-layout">
<AuthShowcase />
<section className="login-panel">
      <div>
        <p className="eyebrow">Logowanie</p>
        <h2>Witaj ponownie</h2>
        <p className="muted">Zaloguj się, żeby wrócić do swoich kursów.</p>
      </div>

      <form onSubmit={onSubmit}>
        <label>
          Email
          <input
            type="email"
            value={form.email}
            onChange={(event) => onFormChange({ ...form, email: event.target.value })}
            autoComplete="email"
            required
          />
        </label>

        <label>
          Hasło
          <input
            type="password"
            value={form.password}
            onChange={(event) => onFormChange({ ...form, password: event.target.value })}
            autoComplete="current-password"
            required
          />
        </label>

        <button type="submit" disabled={loading}>
          {loading ? 'Logowanie...' : 'Zaloguj'}
        </button>
      </form>

      <p className='auth-switch'>
        Nie masz jeszcze konta? <Link to="/register" state={location.state}>Utwórz konto</Link>
      </p>

      {extra}
    </section>
</div>
  )
}
