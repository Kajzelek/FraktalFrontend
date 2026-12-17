import { formatPrice } from '../utils/format'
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
      setError('Brak identyfikatora zamówienia.')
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
        setError(err instanceof Error ? err.message : 'Nie udało się sprawdzić płatności.')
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
        <p className="eyebrow">Płatność</p>
        <h2>{heading(order, cancelled, timedOut)}</h2>
        {order && <p className="muted">{order.courseTitle} · {formatPrice(order.amount)}</p>}
      </div>

      {error && <div className="alert">{error}</div>}

      <p className="muted">{description(order, cancelled, timedOut)}</p>

      <div className="payment-actions">
        <Link to="/courses">Wróć do kursów</Link>
        <Link to="/orders">Moje zamówienia</Link>
      </div>
    </section>
  )
}

function heading(order: Order | null, cancelled: boolean, timedOut: boolean) {
  if (order?.status === 'FAILED') return 'Płatność nie powiodła się'
  if (order?.status === 'CANCELLED') return 'Płatność wygasła'
  if (cancelled) return 'Płatność przerwana'
  if (timedOut) return 'Płatność jeszcze w toku'
  return 'Sprawdzamy płatność...'
}

function description(order: Order | null, cancelled: boolean, timedOut: boolean) {
  if (order?.status === 'FAILED' || order?.status === 'CANCELLED') {
    return 'Nie pobraliśmy pieniędzy. Możesz spróbować kupić kurs jeszcze raz.'
  }
  if (cancelled) {
    return 'Płatność nie została dokończona. Kliknij „Kup kurs”, żeby wrócić do tej samej płatności.'
  }
  if (timedOut) {
    return 'Potwierdzenie z banku jeszcze nie dotarło. Dostęp pojawi się automatycznie, gdy płatność zostanie zaksięgowana. Sprawdź "Moje zamówienia" za kilka minut.'
  }
  return 'Czekamy na potwierdzenie od operatora płatności. Przy BLIK może to potrwać kilka sekund.'
}
