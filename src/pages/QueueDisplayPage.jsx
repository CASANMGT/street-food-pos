import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { STORAGE_KEYS, getQueuePosition } from '../data/menuData'

function readOrdersFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ORDERS)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function QueueDisplayPage({ locale = 'id', setLocale }) {
  const t = {
    id: {
      title: 'Layar Antrian',
      subtitle: 'Tampilan untuk tablet / TV pelanggan',
      preparing: 'Sedang Diproses',
      ready: 'Siap Diambil',
      emptyPreparing: 'Belum ada pesanan yang diproses',
      emptyReady: 'Belum ada pesanan siap diambil',
      backMerchant: 'Kembali ke Merchant',
      refreshHint: 'Auto refresh setiap 2 detik',
      updatedAt: 'Update',
    },
    en: {
      title: 'Queue Display',
      subtitle: 'Customer tablet / TV panel',
      preparing: 'Preparing',
      ready: 'Ready for Pickup',
      emptyPreparing: 'No order is being prepared',
      emptyReady: 'No order is ready yet',
      backMerchant: 'Back to Merchant',
      refreshHint: 'Auto refresh every 2 seconds',
      updatedAt: 'Updated',
    },
  }[locale]

  const [orders, setOrders] = useState(() => readOrdersFromStorage())
  const [lastUpdated, setLastUpdated] = useState(() => new Date())

  const refreshOrders = useCallback(() => {
    setOrders(readOrdersFromStorage())
    setLastUpdated(new Date())
  }, [])

  useEffect(() => {
    refreshOrders()
    const poll = window.setInterval(refreshOrders, 2000)
    window.addEventListener('storage', refreshOrders)
    return () => {
      window.clearInterval(poll)
      window.removeEventListener('storage', refreshOrders)
    }
  }, [refreshOrders])

  const preparingOrders = useMemo(
    () => orders
      .filter((o) => o.status === 'preparing')
      .sort((a, b) => getQueuePosition(a.queueNumber) - getQueuePosition(b.queueNumber)),
    [orders]
  )

  const readyOrders = useMemo(
    () => orders
      .filter((o) => o.status === 'ready')
      .sort((a, b) => getQueuePosition(a.queueNumber) - getQueuePosition(b.queueNumber)),
    [orders]
  )

  return (
    <div className="queue-display-page">
      <header className="queue-display-header">
        <div>
          <h1>{t.title}</h1>
          <p>{t.subtitle}</p>
        </div>
        <div className="queue-display-actions">
          <button
            type="button"
            className="merchant-toggle-btn"
            onClick={() => setLocale?.(locale === 'id' ? 'en' : 'id')}
          >
            {locale === 'id' ? 'EN' : 'ID'}
          </button>
          <Link to="/merchant" className="merchant-toggle-btn merchant-link-btn">
            {t.backMerchant}
          </Link>
        </div>
      </header>

      <p className="queue-display-meta">
        {t.updatedAt}: {lastUpdated.toLocaleTimeString(locale === 'id' ? 'id-ID' : 'en-US')} · {t.refreshHint}
      </p>

      <section className="queue-display-grid">
        <article className="queue-display-column">
          <h2>{t.preparing}</h2>
          <div className="queue-display-list">
            {preparingOrders.length === 0 && <p className="empty-state">{t.emptyPreparing}</p>}
            {preparingOrders.map((order) => (
              <div key={order.id} className="queue-number-card preparing">
                <strong>{order.queueNumber}</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="queue-display-column">
          <h2>{t.ready}</h2>
          <div className="queue-display-list">
            {readyOrders.length === 0 && <p className="empty-state">{t.emptyReady}</p>}
            {readyOrders.map((order) => (
              <div key={order.id} className="queue-number-card ready">
                <strong>{order.queueNumber}</strong>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  )
}
