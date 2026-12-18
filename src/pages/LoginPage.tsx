import { lazy, Suspense, useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { LoginPanel } from '../components/LoginPanel'
import type { LoginForm } from '../types/auth'

// Tylko w trybie deweloperskim: w buildzie produkcyjnym import.meta.env.DEV to false i moduł nie trafia do paczki.
const DevQuickLogin = import.meta.env.DEV ? lazy(() => import('../components/DevQuickLogin')) : null

type LocationState = {
  from?: {
    pathname: string
  }
}

export function LoginPage() {
  const { isAuthenticated, loading, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as LocationState | null
  const [form, setForm] = useState<LoginForm>({
    email: '',
    password: '',
  })

  if (isAuthenticated) {
    return <Navigate to={state?.from?.pathname ?? '/dashboard'} replace />
  }

  async function loginAndRedirect(credentials: LoginForm) {
    await login(credentials)
    navigate(state?.from?.pathname ?? '/dashboard', { replace: true })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await loginAndRedirect(form)
  }

  return (
    <LoginPanel
      form={form}
      loading={loading}
      onFormChange={setForm}
      onSubmit={(event) => void handleSubmit(event)}
      extra={
        DevQuickLogin && (
          <Suspense fallback={null}>
            <DevQuickLogin disabled={loading} onLogin={loginAndRedirect} />
          </Suspense>
        )
      }
    />
  )
}
