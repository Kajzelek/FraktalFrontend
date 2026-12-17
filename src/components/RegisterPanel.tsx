import { AuthShowcase } from './AuthShowcase'
import type { SubmitEvent } from 'react';
import type { RegisterForm } from '../types/auth';
import { Link, useLocation } from 'react-router-dom'

type RegisterPanelProps = {
    form: RegisterForm
    loading: boolean
    validationError: string
    onFormChange: (form: RegisterForm) => void
    onSubmit: (event: SubmitEvent<HTMLFormElement>) => void
}

export function RegisterPanel({
    form,
    loading,
    validationError,
    onFormChange,
    onSubmit,
}: RegisterPanelProps) {
  const location = useLocation()
    return (
        <div className="auth-layout">
<AuthShowcase />
<section className="login-panel">
            <div>
                <p className="eyebrow">Rejestracja</p>
                <h2>Utwórz konto</h2>
                <p className="muted">Konto jest bezpłatne. Kurs kupujesz dopiero wtedy, gdy zechcesz.</p>
            </div>

            {validationError && <div className="alert">{validationError}</div>}

            <form onSubmit={onSubmit}>
                <label>
                    Nazwa użytkownika
                    <input
                        type="text"
                        value={form.username}
                        onChange={(event) =>
                            onFormChange({ ...form, username: event.target.value })
                        }
                        autoComplete="username"
                        required
                    />
                </label>
                <label>
                    Email
                    <input
                        type="email"
                        value={form.email}
                        onChange={(event) =>
                            onFormChange({ ...form, email: event.target.value })
                        }
                        autoComplete="email"
                        required
                    />
                </label>

                <label>
                    Hasło
                    <input
                        type="password"
                        value={form.password}
                        onChange={(event) =>
                            onFormChange({ ...form, password: event.target.value })
                        }
                        autoComplete="new-password"
                        required
                    />
                </label>

                <label>
                    Powtórz hasło
                    <input
                        type="password"
                        value={form.confirmPassword}
                        onChange={(event) =>
                            onFormChange({ ...form, confirmPassword: event.target.value })
                        }
                        autoComplete="new-password"
                        required
                    />
                </label>

                <button type="submit" disabled={loading}>
                    {loading ? 'Tworzenie konta...' : 'Utwórz konto'}
                </button>
            </form>
            <p className='auth-switch'>
                Masz już konto? <Link to="/login" state={location.state}>Zaloguj się</Link>
            </p>
        </section>
</div>
    )
}