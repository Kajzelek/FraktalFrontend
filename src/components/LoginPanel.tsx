import { AuthShowcase } from './AuthShowcase'
import type { FormEvent } from 'react'
import type { LoginForm } from '../types/auth'
import { Link } from 'react-router-dom'

type LoginPanelProps = {
  form: LoginForm
  loading: boolean
  onFormChange: (form: LoginForm) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export function LoginPanel({ form, loading, onFormChange, onSubmit }: LoginPanelProps) {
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
        Nie masz jeszcze konta? <Link to="/register">Utwórz konto</Link>
      </p>

    </section>
</div>
  )
}
