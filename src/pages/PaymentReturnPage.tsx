import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { getMyOrder } from '../api/orderApi'
import { useAuth } from '../auth/AuthContext'
import type { Order } from '../types/order'

// Stripe potwierdza platnosc webhookiem, zwykle w ciagu kilku sekund (BLIK moze chwile dluzej).
const POLL_INTERVAL_MS = 2000
const MAX_POLL_ATTEMPTS = 30

export function PaymentReturnPage() {
  const { token } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const orderId = searchParams.get('orderId')
  const cancelled = searchParams.get('cancelled') === 'true'
  const [order, setOrder] = useState<Order | null>(null)
  const [error, setError] = useState('')
  const [timedOut, setTimedOut] = useState(false)

  useEffect(() => {
    if (!orderId) {
      setError('Brak identyfikatora zamowienia.')
      return
    }

    let attempts = 0
    let timer: ReturnType<typeof setTimeout> | undefined
    let active = true

    async function poll() {
      attempts += 1

      try {
        const result = await getMyOrder(orderId!, token)
        if (!active) return
        setOrder(result)

        if (result.accessGranted) {
          navigate(`/courses/${result.courseId}`, { replace: true })
          return
        }

        // Po anulowaniu na stronie Stripe zamowienie zostaje PENDING; nie ma na co czekac.
        if (cancelled || result.status !== 'PENDING') {
          return
        }
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : 'Nie udalo sie sprawdzic platnosci.')
        return
      }

      if (attempts >= MAX_POLL_ATTEMPTS) {
        setTimedOut(true)
        return
      }

      timer = setTimeout(() => void poll(), POLL_INTERVAL_MS)
    }

    void poll()

    return () => {
      active = false
      if (timer) clearTimeout(timer)
    }
  }, [orderId, cancelled, token, navigate])

  return (
    <section className="payment-panel">
      <div>
        <p className="eyebrow">Platnosc</p>
        <h2>{heading(order, cancelled, timedOut)}</h2>
        {order && <p className="muted">{order.courseTitle} · {order.amount.toFixed(2)} zl</p>}
      </div>

      {error && <div className="alert">{error}</div>}

      <p className="muted">{description(order, cancelled, timedOut)}</p>

      <div className="payment-actions">
        <Link to="/courses">Wroc do kursow</Link>
        <Link to="/orders">Moje zamowienia</Link>
      </div>
    </section>
  )
}

function heading(order: Order | null, cancelled: boolean, timedOut: boolean) {
  if (order?.status === 'FAILED') return 'Platnosc nie powiodla sie'
  if (order?.status === 'CANCELLED') return 'Platnosc wygasla'
  if (cancelled) return 'Platnosc przerwana'
  if (timedOut) return 'Platnosc jeszcze w toku'
  return 'Sprawdzamy platnosc...'
}

function description(order: Order | null, cancelled: boolean, timedOut: boolean) {
  if (order?.status === 'FAILED' || order?.status === 'CANCELLED') {
    return 'Nie pobralismy pieniedzy. Mozesz sprobowac kupic kurs jeszcze raz.'
  }
  if (cancelled) {
    return 'Platnosc nie zostala dokonczona. Kliknij "Kup" przy kursie, zeby wrocic do tej samej platnosci.'
  }
  if (timedOut) {
    return 'Potwierdzenie z banku jeszcze nie dotarlo. Dostep pojawi sie automatycznie, gdy platnosc zostanie zaksiegowana. Sprawdz "Moje zamowienia" za kilka minut.'
  }
  return 'Czekamy na potwierdzenie od operatora platnosci. Przy BLIK moze to potrwac kilka sekund.'
}
