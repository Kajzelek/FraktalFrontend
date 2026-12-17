import { formatDate, formatPrice, formatWholePrice } from '../utils/format'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { cancelOrder, failOrder, getAdminOrders, markOrderAsPaid } from '../api/orderApi'
import { useAuth } from '../auth/AuthContext'
import type { Order, PaymentStatus } from '../types/order'

type OrderAction = 'PAID' | 'CANCELLED' | 'FAILED'

export function AdminOrdersPage() {
  const { token } = useAuth()
  const navigate = useNavigate()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    void loadOrders()
  }, [token])

  const paidOrders = useMemo(() => orders.filter((order) => order.status === 'PAID'), [orders])
  const pendingOrders = useMemo(() => orders.filter((order) => order.status === 'PENDING'), [orders])
  const totalAmount = paidOrders.reduce((sum, order) => sum + order.amount, 0)

  async function loadOrders() {
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      setOrders(await getAdminOrders(token))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się pobrać zamówień.')
    } finally {
      setLoading(false)
    }
  }

  async function handleOrderAction(order: Order, action: OrderAction) {
    const confirmed = window.confirm(getConfirmMessage(order, action))

    if (!confirmed) {
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const updated = await updateOrderStatus(order.id, action)

      setOrders((current) => current.map((item) => (item.id === updated.id ? updated : item)))
      setSuccess(getSuccessMessage(action))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się zmienić statusu zamówienia.')
    } finally {
      setLoading(false)
    }
  }

  function updateOrderStatus(orderId: string, action: OrderAction) {
    if (action === 'PAID') {
      return markOrderAsPaid(orderId, token)
    }

    if (action === 'CANCELLED') {
      return cancelOrder(orderId, token)
    }

    return failOrder(orderId, token)
  }

  return (
    <section className="orders-page">
      <div className="admin-heading-row">
        <div className="section-heading">
          <p className="eyebrow">Admin</p>
          <h2>Zamówienia</h2>
        </div>
        <button type="button" className="secondary-button" onClick={() => navigate('/admin/courses')}>
          Wróć do kursów
        </button>
      </div>

      {error && <div className="alert">{error}</div>}
      {success && <div className="success-alert">{success}</div>}

      <section className="dashboard-stats">
        <article>
          <span>Wszystkie</span>
          <strong>{orders.length}</strong>
        </article>
        <article>
          <span>Oczekujące</span>
          <strong>{pendingOrders.length}</strong>
        </article>
        <article>
          <span>Przychód</span>
          <strong>{formatWholePrice(totalAmount)}</strong>
        </article>
      </section>

      {loading && orders.length === 0 ? (
        <p className="muted">Ładowanie zamówień...</p>
      ) : orders.length === 0 ? (
        <p className="muted">Nie ma jeszcze zamówień.</p>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <article className="order-row" key={order.id}>
              <div>
                <div className="lesson-title-line">
                  <h3>{order.courseTitle}</h3>
                  <span className={getStatusClassName(order.status)}>{getStatusLabel(order.status)}</span>
                  {order.accessGranted && <span className="status done">Dostęp aktywny</span>}
                </div>
                <div className="course-meta">
                  <span>{formatPrice(order.amount)}</span>
                  <span>Utworzono: {formatDate(order.createdAt)}</span>
                  <span>Opłacono: {order.paidAt ? formatDate(order.paidAt) : '-'}</span>
                </div>
                <p>ID użytkownika: {order.userId}</p>
              </div>

              <div className="admin-row-actions">
                <button
                  type="button"
                  className="secondary-button"
                  disabled={loading}
                  onClick={() => navigate(`/courses/${order.courseId}`)}
                >
                  Kurs
                </button>
                <button
                  type="button"
                  disabled={loading || order.status !== 'PENDING'}
                  onClick={() => void handleOrderAction(order, 'PAID')}
                >
                  Opłacone
                </button>
                <button
                  type="button"
                  className="secondary-button"
                  disabled={loading || order.status !== 'PENDING'}
                  onClick={() => void handleOrderAction(order, 'CANCELLED')}
                >
                  Anuluj
                </button>
                <button
                  type="button"
                  className="secondary-button"
                  disabled={loading || order.status !== 'PENDING'}
                  onClick={() => void handleOrderAction(order, 'FAILED')}
                >
                  Nieudane
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

function getStatusLabel(status: PaymentStatus) {
  switch (status) {
    case 'PAID':
      return 'Opłacone'
    case 'PENDING':
      return 'Oczekuje'
    case 'CANCELLED':
      return 'Anulowane'
    case 'FAILED':
      return 'Nieudane'
  }
}

function getStatusClassName(status: PaymentStatus) {
  if (status === 'PAID') {
    return 'status done'
  }

  if (status === 'PENDING') {
    return 'status free'
  }

  return 'status locked'
}

function getConfirmMessage(order: Order, action: OrderAction) {
  if (action === 'PAID') {
    return `Czy oznaczyć zamówienie "${order.courseTitle}" jako opłacone?`
  }

  if (action === 'CANCELLED') {
    return `Czy anulować zamówienie "${order.courseTitle}"?`
  }

  return `Czy oznaczyć zamówienie "${order.courseTitle}" jako nieudane?`
}

function getSuccessMessage(action: OrderAction) {
  if (action === 'PAID') {
    return 'Zamówienie zostało oznaczone jako opłacone.'
  }

  if (action === 'CANCELLED') {
    return 'Zamówienie zostało anulowane.'
  }

  return 'Zamówienie zostało oznaczone jako nieudane.'
}
