import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMenu, useOrders, usePromotions } from '../hooks/useLocalStorage'
import { CATEGORIES, STORAGE_KEYS } from '../data/menuData'
import { AppLayout } from '../components/AppLayout'
import { QRISPayment } from '../components/QRISPayment'
import { QueueBadge } from '../components/QueueBadge'
import { formatIDR } from '../utils/formatIDR'
import { isSupabaseEnabled } from '../services/supabaseClient'
import { supabaseStore } from '../services/supabaseStore'

export function MerchantPage({ locale = 'id', setLocale }) {
  const CHANGELOG_VERSION = 'v1.4.0'
  const t = {
    id: {
      home: 'Home',
      buyer: 'Buyer',
      merchant: 'Merchant',
      cancel: 'Batal',
      display: 'Layar Antrian',
      changelog: 'Changelog',
      settings: 'Settings',
      migrate: 'Migrasi Local Data ke Supabase',
      migrating: 'Migrasi...',
      migrateSuccess: 'Migrasi selesai',
      migrateFail: 'Migrasi gagal',
      supabaseOn: 'Supabase terhubung',
      supabaseOff: 'Supabase belum dikonfigurasi',
      openChangelog: 'Lihat Changelog',
    },
    en: {
      home: 'Home',
      buyer: 'Buyer',
      merchant: 'Merchant',
      cancel: 'Cancel',
      display: 'Queue Display',
      changelog: 'Changelog',
      settings: 'Settings',
      migrate: 'Migrate Local Data to Supabase',
      migrating: 'Migrating...',
      migrateSuccess: 'Migration completed',
      migrateFail: 'Migration failed',
      supabaseOn: 'Supabase connected',
      supabaseOff: 'Supabase not configured',
      openChangelog: 'Open Changelog',
    },
  }[locale]
  const { menu, addItem, updateItem, removeItem } = useMenu()
  const { orders, updateOrderStatus, updateOrderPaymentStatus } = useOrders()
  const { promotions, addPromotion, togglePromotion, removePromotion } = usePromotions()
  const [tab, setTab] = useState('orders')
  const [menuFilter, setMenuFilter] = useState('all')
  const [financeFilter, setFinanceFilter] = useState('today')
  const [financeTab, setFinanceTab] = useState('transactions')
  const [analyticsRange, setAnalyticsRange] = useState('7d')
  const [selectedAnalyticsDay, setSelectedAnalyticsDay] = useState(null)
  const [txPage, setTxPage] = useState(1)
  const [selectedReceipt, setSelectedReceipt] = useState(null)
  const [toast, setToast] = useState(null)
  const [editing, setEditing] = useState(null)
  const [isMigrating, setIsMigrating] = useState(false)
  const [promoError, setPromoError] = useState('')
  const [promoForm, setPromoForm] = useState({
    title: '',
    description: '',
    type: 'percent',
    value: '',
    startTime: '',
    endTime: '',
    appliesOn: 'all',
    targetType: 'all',
    targetMenuId: '',
  })
  const [form, setForm] = useState({
    name: '',
    category: 'food',
    price: '',
    cookMinutes: '',
    description: '',
    image: '',
  })

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    window.clearTimeout(window.__merchantToastTimeout)
    window.__merchantToastTimeout = window.setTimeout(() => setToast(null), 2200)
  }

  const resetForm = () => {
    setForm({ name: '', category: 'food', price: '', cookMinutes: '', description: '', image: '' })
    setEditing(null)
  }

  const handleAdd = (e) => {
    e.preventDefault()
    const price = parseInt(form.price, 10)
    const cookMinutes = parseInt(form.cookMinutes, 10) || 5
    if (!form.name || !price) return
    const itemData = {
      name: form.name,
      category: form.category,
      price,
      cookMinutes,
      description: form.description || undefined,
      image: form.image || undefined,
    }
    if (editing) {
      updateItem(editing.id, itemData)
    } else {
      addItem(itemData)
    }
    resetForm()
  }

  const startEdit = (item) => {
    setEditing(item)
    setForm({
      name: item.name,
      category: item.category,
      price: String(item.price),
      cookMinutes: String(item.cookMinutes ?? 5),
      description: item.description || '',
      image: item.image || '',
    })
  }

  const activeOrders = orders.filter((o) => o.status !== 'completed')
  const pendingPaymentOrders = activeOrders.filter((o) => o.paymentStatus !== 'paid')
  const paidOrders = activeOrders.filter((o) => o.paymentStatus === 'paid' && o.status === 'pending')
  const preparingOrders = activeOrders.filter((o) => o.status === 'preparing')
  const readyOrders = activeOrders.filter((o) => o.status === 'ready')
  const filteredMenu = menuFilter === 'all'
    ? menu
    : menu.filter((m) => m.category === menuFilter)

  const inRange = (iso, filter) => {
    const d = new Date(iso)
    const now = new Date()
    const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    if (filter === 'today') return d >= startToday
    if (filter === 'yesterday') {
      const y = new Date(startToday)
      y.setDate(y.getDate() - 1)
      return d >= y && d < startToday
    }
    if (filter === 'thisWeek') {
      const wk = new Date(startToday)
      wk.setDate(wk.getDate() - wk.getDay())
      return d >= wk
    }
    if (filter === 'thisMonth') {
      const m = new Date(now.getFullYear(), now.getMonth(), 1)
      return d >= m
    }
    if (filter === 'lastMonth') {
      const m0 = new Date(now.getFullYear(), now.getMonth(), 1)
      const m1 = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      return d >= m1 && d < m0
    }
    return true
  }

  const paidTransactions = orders.filter((o) => o.paymentStatus === 'paid' && inRange(o.createdAt, financeFilter))
  const revenue = paidTransactions.reduce((sum, o) => sum + o.total, 0)
  const transactionsCount = paidTransactions.length
  const avgTicket = transactionsCount > 0 ? Math.round(revenue / transactionsCount) : 0

  const bestSelling30 = useMemo(() => {
    const t30 = Date.now() - 30 * 24 * 60 * 60 * 1000
    const map = new Map()
    orders
      .filter((o) => o.paymentStatus === 'paid' && new Date(o.createdAt).getTime() >= t30)
      .forEach((o) => o.items.forEach((it) => map.set(it.name, (map.get(it.name) || 0) + it.qty)))
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]).slice(0, 10)
  }, [orders])

  const todayTransactions = orders.filter((o) => o.paymentStatus === 'paid' && inRange(o.createdAt, 'today'))
  const todayRevenue = todayTransactions.reduce((sum, o) => sum + o.total, 0)

  const analyticsDaily = useMemo(() => {
    const days = analyticsRange === '30d' ? 30 : 7
    const bucket = Array.from({ length: days }, (_, idx) => {
      const d = new Date()
      d.setHours(0, 0, 0, 0)
      d.setDate(d.getDate() - (days - idx))
      const key = d.toISOString().slice(0, 10)
      return {
        key,
        label: d.toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-US', { day: '2-digit', month: '2-digit' }),
        revenue: 0,
        tx: 0,
      }
    })
    const byKey = new Map(bucket.map((b) => [b.key, b]))
    orders
      .filter((o) => o.paymentStatus === 'paid')
      .forEach((o) => {
        const dayKey = new Date(o.createdAt).toISOString().slice(0, 10)
        const b = byKey.get(dayKey)
        if (!b) return
        b.revenue += o.total
        b.tx += 1
      })
    return bucket
  }, [orders, analyticsRange, locale])

  const maxAnalyticsRevenue = Math.max(...analyticsDaily.map((d) => d.revenue), 1)
  const maxAnalyticsTx = Math.max(...analyticsDaily.map((d) => d.tx), 1)
  const perPage = 5
  const totalTxPages = Math.max(1, Math.ceil(paidTransactions.length / perPage))
  const pagedTransactions = paidTransactions.slice((txPage - 1) * perPage, txPage * perPage)

  useEffect(() => {
    setTxPage(1)
  }, [financeFilter])

  useEffect(() => {
    if (txPage > totalTxPages) setTxPage(totalTxPages)
  }, [txPage, totalTxPages])

  const previewTargetMenus = useMemo(() => {
    if (promoForm.targetType === 'all') return menu
    return menu.filter((m) => m.id === promoForm.targetMenuId)
  }, [menu, promoForm.targetType, promoForm.targetMenuId])

  const exportTransactionsCsv = () => {
    const rows = paidTransactions.map((o) => [
      o.receiptId || o.id,
      new Date(o.createdAt).toLocaleString('id-ID'),
      o.paymentStatus || '',
      o.items.map((it) => `${it.name} x${it.qty}`).join('; '),
      o.total,
    ])
    const header = ['Receipt ID', 'Date', 'Payment Status', 'Items', 'Total IDR']
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `transactions-${financeFilter}.csv`
    link.click()
    URL.revokeObjectURL(url)
    showToast('CSV exported')
  }

  const setOrderPaymentPaid = (orderId) => {
    updateOrderPaymentStatus(orderId, 'paid')
    showToast('Payment confirmed')
  }

  const moveOrderStatus = (orderId, status) => {
    updateOrderStatus(orderId, status)
    showToast(`Order moved to ${status}`)
  }

  const parseLocalArray = (key) => {
    try {
      const raw = localStorage.getItem(key)
      const parsed = raw ? JSON.parse(raw) : []
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }

  const handleMigrateLocalToSupabase = async () => {
    if (!isSupabaseEnabled) {
      showToast(t.supabaseOff)
      return
    }
    setIsMigrating(true)
    try {
      const localMenu = parseLocalArray(STORAGE_KEYS.MENU)
      const localOrders = parseLocalArray(STORAGE_KEYS.ORDERS)
      const localPromos = parseLocalArray(STORAGE_KEYS.PROMOTIONS)
      await Promise.all([
        ...localMenu.map((item) => supabaseStore.upsertMenuItem(item)),
        ...localOrders.map((item) => supabaseStore.upsertOrderItem(item)),
        ...localPromos.map((item) => supabaseStore.upsertPromotionItem(item)),
      ])
      showToast(`${t.migrateSuccess} (${localMenu.length} menu, ${localOrders.length} orders, ${localPromos.length} promos)`)
    } catch (error) {
      console.error(error)
      showToast(t.migrateFail)
    } finally {
      setIsMigrating(false)
    }
  }

  const renderOrderCard = (order, actionNode) => (
    <div key={order.id} className="order-card">
      <div className="order-header">
        <QueueBadge queueNumber={order.queueNumber} />
        <span className="order-time">
          {new Date(order.createdAt).toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      </div>
      <div className={`order-chip chip-${order.paymentStatus === 'paid' ? 'paid' : 'pending'}`}>
        {order.paymentStatus === 'paid' ? 'Paid' : 'Pending Payment'}
      </div>
      <ul className="order-items">
        {order.items.map(({ id, name, qty, price }) => (
          <li key={id}>
            {name} × {qty} — {formatIDR(price * qty)}
          </li>
        ))}
      </ul>
      <p className="order-total">{formatIDR(order.total)}</p>
      <p className="order-eta">Estimasi: ~{order.estimatedMinutes} menit</p>
      <p className="order-eta">Receipt: {order.receiptId || order.id}</p>
      {actionNode}
    </div>
  )

  const toMinutes = (hhmm) => {
    if (!hhmm) return null
    const [h, m] = hhmm.split(':').map(Number)
    return (h * 60) + m
  }

  const overlapTime = (aStart, aEnd, bStart, bEnd) => {
    const as = toMinutes(aStart)
    const ae = toMinutes(aEnd)
    const bs = toMinutes(bStart)
    const be = toMinutes(bEnd)
    if (as == null || ae == null || bs == null || be == null) return true
    return as <= be && bs <= ae
  }

  const overlapTarget = (aType, aMenu, bType, bMenu) => {
    if (aType === 'all' || bType === 'all') return true
    return aMenu && bMenu && aMenu === bMenu
  }

  const overlapDay = (aDay = 'all', bDay = 'all') => {
    if (aDay === 'all' || bDay === 'all') return true
    return aDay === bDay
  }

  const merchantSidebar = (
    <>
      <Link to="/" className="sidebar-link">← {t.home}</Link>
      <div className="sidebar-divider" />
      <nav className="sidebar-nav">
        <span className="sidebar-label">Merchant</span>
        <Link to="/display" target="_blank" rel="noreferrer" className="sidebar-link">
          {t.display}
        </Link>
        <button
          type="button"
          className={`sidebar-link ${tab === 'orders' ? 'active' : ''}`}
          onClick={() => setTab('orders')}
        >
          Order Status
        </button>
        <button
          type="button"
          className={`sidebar-link ${tab === 'menu' ? 'active' : ''}`}
          onClick={() => setTab('menu')}
        >
          Menu Management
        </button>
        <button
          type="button"
          className={`sidebar-link ${tab === 'promotions' ? 'active' : ''}`}
          onClick={() => setTab('promotions')}
        >
          Promotions
        </button>
        <button
          type="button"
          className={`sidebar-link ${tab === 'finance' ? 'active' : ''}`}
          onClick={() => setTab('finance')}
        >
          Financial
        </button>
        <button
          type="button"
          className={`sidebar-link ${tab === 'settings' ? 'active' : ''}`}
          onClick={() => setTab('settings')}
        >
          {t.settings}
        </button>
      </nav>
    </>
  )

  return (
    <AppLayout
      topBarTitle={t.merchant}
      sidebar={merchantSidebar}
      topBarActions={(
        <>
          <button
            type="button"
            className="merchant-toggle-btn"
            onClick={() => setLocale?.(locale === 'id' ? 'en' : 'id')}
          >
            {locale === 'id' ? 'EN' : 'ID'}
          </button>
          <Link to="/changelog" className="merchant-toggle-btn merchant-link-btn">
            {t.changelog} {CHANGELOG_VERSION}
          </Link>
          <Link to="/buyer" className="merchant-toggle-btn merchant-link-btn">
            {t.buyer}
          </Link>
        </>
      )}
    >
      {tab === 'orders' && (
        <div className="orders-section">
          {activeOrders.length > 0 && (
            <div className="queue-summary">
              <span className="queue-summary-label">Antrian:</span>
              <strong>{activeOrders.length} pesanan</strong>
            </div>
          )}
          {activeOrders.length === 0 ? (
            <p className="empty-state">Belum ada pesanan</p>
          ) : (
            <div className="orders-board">
              <section className="orders-column">
                <h3>Pending Payment ({pendingPaymentOrders.length})</h3>
                {pendingPaymentOrders.map((order) => renderOrderCard(order, (
                  <>
                    <QRISPayment amount={order.total} orderId={order.id} size={120} />
                    <button className="status-btn active" onClick={() => setOrderPaymentPaid(order.id)}>
                      Konfirmasi Paid
                    </button>
                  </>
                )))}
              </section>
              <section className="orders-column">
                <h3>Paid ({paidOrders.length})</h3>
                {paidOrders.map((order) => renderOrderCard(order, (
                  <button className="status-btn active" onClick={() => moveOrderStatus(order.id, 'preparing')}>
                    Start Preparing
                  </button>
                )))}
              </section>
              <section className="orders-column">
                <h3>Preparing ({preparingOrders.length})</h3>
                {preparingOrders.map((order) => renderOrderCard(order, (
                  <button className="status-btn active" onClick={() => moveOrderStatus(order.id, 'ready')}>
                    Mark Ready
                  </button>
                )))}
              </section>
              <section className="orders-column">
                <h3>Ready ({readyOrders.length})</h3>
                {readyOrders.map((order) => renderOrderCard(order, (
                  <button className="status-btn" onClick={() => moveOrderStatus(order.id, 'completed')}>
                    Complete
                  </button>
                )))}
              </section>
            </div>
          )}
        </div>
      )}

      {tab === 'menu' && (
        <div className="menu-section">
          <form className="menu-form" onSubmit={handleAdd}>
            <input
              type="text"
              placeholder="Nama menu"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
            />
            <input
              type="text"
              placeholder="Deskripsi"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
            <select
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Harga (IDR)"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              required
            />
            <input
              type="number"
              placeholder="Menit masak"
              value={form.cookMinutes}
              onChange={(e) => setForm((f) => ({ ...f, cookMinutes: e.target.value }))}
              min="1"
            />
            <input
              type="url"
              placeholder="URL Gambar"
              value={form.image}
              onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
              className="menu-form-full"
            />
            <div className="menu-form-actions">
              <button type="submit">{editing ? 'Simpan' : 'Tambah'}</button>
              {editing && (
                <button type="button" onClick={resetForm}>{t.cancel}</button>
              )}
            </div>
          </form>

          <div className="menu-filter">
            <label>Filter: </label>
            <select
              value={menuFilter}
              onChange={(e) => setMenuFilter(e.target.value)}
            >
              <option value="all">Semua</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </div>

          <div className="menu-list">
            {filteredMenu.map((item) => (
              <div key={item.id} className="menu-list-item">
                {item.image && (
                  <img src={item.image} alt="" className="menu-list-thumb" onError={(e) => { e.target.style.display = 'none' }} />
                )}
                <div className="menu-list-info">
                  <strong>{item.name}</strong>
                  {item.description && <span className="menu-list-desc">{item.description}</span>}
                  <span className="menu-list-meta">
                    {formatIDR(item.price)} · {item.cookMinutes} menit
                  </span>
                </div>
                <div className="menu-list-actions">
                  <button type="button" onClick={() => startEdit(item)}>Edit</button>
                  <button type="button" onClick={() => removeItem(item.id)}>Hapus</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'promotions' && (
        <div className="menu-section">
          <form className="menu-form" onSubmit={(e) => {
            e.preventDefault()
            if (!promoForm.title || !promoForm.value) return
            if (promoForm.targetType === 'single' && !promoForm.targetMenuId) {
              setPromoError('Pilih menu target untuk promo single item.')
              return
            }
            const conflict = promotions.some((p) => {
              if (!p.active) return false
              return overlapTarget(p.targetType || 'all', p.targetMenuId, promoForm.targetType, promoForm.targetMenuId)
                && overlapTime(p.startTime, p.endTime, promoForm.startTime, promoForm.endTime)
                && overlapDay(p.appliesOn || 'all', promoForm.appliesOn)
            })
            if (conflict) {
              setPromoError('Promo bentrok: target menu dan jam promo overlap dengan promo aktif lain.')
              return
            }
            setPromoError('')
            addPromotion({
              title: promoForm.title,
              description: promoForm.description,
              type: promoForm.type,
              value: Number(promoForm.value),
              startTime: promoForm.startTime || undefined,
              endTime: promoForm.endTime || undefined,
              appliesOn: promoForm.appliesOn,
              targetType: promoForm.targetType,
              targetMenuId: promoForm.targetType === 'single' ? promoForm.targetMenuId : undefined,
              active: true,
            })
            showToast('Promotion created')
            setPromoForm({
              title: '',
              description: '',
              type: 'percent',
              value: '',
              startTime: '',
              endTime: '',
              appliesOn: 'all',
              targetType: 'all',
              targetMenuId: '',
            })
          }}>
            <input type="text" placeholder="Judul promo" value={promoForm.title} onChange={(e) => setPromoForm((p) => ({ ...p, title: e.target.value }))} />
            <input type="text" placeholder="Deskripsi promo" value={promoForm.description} onChange={(e) => setPromoForm((p) => ({ ...p, description: e.target.value }))} />
            <select value={promoForm.type} onChange={(e) => setPromoForm((p) => ({ ...p, type: e.target.value }))}>
              <option value="percent">Percent</option>
              <option value="fixed">Fixed</option>
            </select>
            <input type="number" placeholder="Nilai promo" value={promoForm.value} onChange={(e) => setPromoForm((p) => ({ ...p, value: e.target.value }))} />
            <input type="time" value={promoForm.startTime} onChange={(e) => setPromoForm((p) => ({ ...p, startTime: e.target.value }))} />
            <input type="time" value={promoForm.endTime} onChange={(e) => setPromoForm((p) => ({ ...p, endTime: e.target.value }))} />
            <select value={promoForm.appliesOn} onChange={(e) => setPromoForm((p) => ({ ...p, appliesOn: e.target.value }))}>
              <option value="all">Setiap Hari</option>
              <option value="weekday">Weekday</option>
              <option value="weekend">Weekend</option>
            </select>
            <select value={promoForm.targetType} onChange={(e) => setPromoForm((p) => ({ ...p, targetType: e.target.value }))}>
              <option value="all">Semua Menu</option>
              <option value="single">Satu Menu</option>
            </select>
            {promoForm.targetType === 'single' && (
              <select value={promoForm.targetMenuId} onChange={(e) => setPromoForm((p) => ({ ...p, targetMenuId: e.target.value }))}>
                <option value="">Pilih Menu</option>
                {menu.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            )}
            <button type="submit">Tambah Promo</button>
          </form>
          <div className="promo-preview">
            <p className="queue-summary-label">Preview affected menu:</p>
            <div className="promo-preview-list">
              {previewTargetMenus.slice(0, 5).map((m) => (
                <span key={m.id} className="promo-preview-chip">{m.name}</span>
              ))}
              {previewTargetMenus.length === 0 && <span className="promo-preview-chip">No menu selected</span>}
              {previewTargetMenus.length > 5 && <span className="promo-preview-chip">+{previewTargetMenus.length - 5} more</span>}
            </div>
          </div>
          {promoError && <p className="form-error">{promoError}</p>}
          <div className="menu-list">
            {promotions.map((p) => (
              <div key={p.id} className="menu-list-item">
                <div className="menu-list-info">
                  <strong>{p.title}</strong>
                  <span className="menu-list-desc">{p.description}</span>
                  <span className="menu-list-meta">
                    {p.type === 'percent' ? `${p.value}%` : formatIDR(p.value)} · {p.active ? 'Active' : 'Inactive'}
                    {p.startTime && p.endTime ? ` · ${p.startTime}-${p.endTime}` : ''}
                    {p.appliesOn ? ` · ${p.appliesOn}` : ''}
                    {p.targetType === 'single' ? ` · Menu: ${(menu.find((m) => m.id === p.targetMenuId)?.name) || '-'}` : ' · Menu: all'}
                  </span>
                </div>
                <div className="menu-list-actions">
                  <button onClick={() => { togglePromotion(p.id); showToast(p.active ? 'Promotion disabled' : 'Promotion enabled') }}>
                    {p.active ? 'Disable' : 'Enable'}
                  </button>
                  <button onClick={() => { removePromotion(p.id); showToast('Promotion deleted') }}>Hapus</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'finance' && (
        <div className="menu-section">
          <div className="finance-tabs">
            <button
              type="button"
              className={`merchant-tab ${financeTab === 'transactions' ? 'active' : ''}`}
              onClick={() => setFinanceTab('transactions')}
            >
              Transactions
            </button>
            <button
              type="button"
              className={`merchant-tab ${financeTab === 'bestSelling' ? 'active' : ''}`}
              onClick={() => setFinanceTab('bestSelling')}
            >
              Best Selling
            </button>
          </div>
          <div className="menu-filter">
            <label>Filter:</label>
            <select value={financeFilter} onChange={(e) => setFinanceFilter(e.target.value)}>
              <option value="today">Today</option>
              <option value="yesterday">Yesterday</option>
              <option value="thisWeek">This Week</option>
              <option value="thisMonth">This Month</option>
              <option value="lastMonth">Last Month</option>
            </select>
            <button type="button" className="status-btn active" onClick={exportTransactionsCsv}>
              Export CSV
            </button>
          </div>
          {financeTab === 'transactions' && (
            <>
              <div className="analytics-panel">
                <div className="analytics-head">
                  <h3 className="sidebar-label">Analytics (past days, excluding today)</h3>
                  <div className="finance-tabs">
                    <button
                      type="button"
                      className={`merchant-tab ${analyticsRange === '7d' ? 'active' : ''}`}
                      onClick={() => setAnalyticsRange('7d')}
                    >
                      7 Days
                    </button>
                    <button
                      type="button"
                      className={`merchant-tab ${analyticsRange === '30d' ? 'active' : ''}`}
                      onClick={() => setAnalyticsRange('30d')}
                    >
                      30 Days
                    </button>
                  </div>
                </div>
                <div className="analytics-grid">
                  <section className="chart-card">
                    <h4>Earnings</h4>
                    <div className="bar-chart">
                      {analyticsDaily.map((d) => (
                        <button
                          key={`rev-${d.key}`}
                          type="button"
                          className={`bar-group ${selectedAnalyticsDay === d.key ? 'active' : ''}`}
                          onClick={() => setSelectedAnalyticsDay((cur) => (cur === d.key ? null : d.key))}
                        >
                          <div
                            className="bar revenue"
                            style={{ height: `${Math.max(6, Math.round((d.revenue / maxAnalyticsRevenue) * 100))}%` }}
                            title={`${d.label}: ${formatIDR(d.revenue)}`}
                          />
                          <span>{d.label}</span>
                        </button>
                      ))}
                    </div>
                  </section>
                  <section className="chart-card">
                    <h4>Transactions</h4>
                    <div className="bar-chart">
                      {analyticsDaily.map((d) => (
                        <button
                          key={`tx-${d.key}`}
                          type="button"
                          className={`bar-group ${selectedAnalyticsDay === d.key ? 'active' : ''}`}
                          onClick={() => setSelectedAnalyticsDay((cur) => (cur === d.key ? null : d.key))}
                        >
                          <div
                            className="bar tx"
                            style={{ height: `${Math.max(6, Math.round((d.tx / maxAnalyticsTx) * 100))}%` }}
                            title={`${d.label}: ${d.tx} tx`}
                          />
                          <span>{d.label}</span>
                        </button>
                      ))}
                    </div>
                  </section>
                </div>
              </div>
              <div className="kpi-strip">
                <div className="kpi-card">
                  <span className="queue-summary-label">Today Revenue</span>
                  <strong>{formatIDR(todayRevenue)}</strong>
                </div>
                <div className="kpi-card">
                  <span className="queue-summary-label">Filtered Orders</span>
                  <strong>{transactionsCount}</strong>
                </div>
                <div className="kpi-card">
                  <span className="queue-summary-label">Filtered Avg Ticket</span>
                  <strong>{formatIDR(avgTicket)}</strong>
                </div>
              </div>
              <div className="queue-summary">
                <span className="queue-summary-label">
                  {financeFilter === 'today' ? 'Today Revenue' : 'Revenue'}
                </span>
                <strong>{formatIDR(revenue)}</strong>
              </div>
              <div className="menu-list">
                {pagedTransactions.map((o) => (
                  <div
                    key={o.id}
                    className={`menu-list-item ${selectedAnalyticsDay === new Date(o.createdAt).toISOString().slice(0, 10) ? 'menu-list-item-highlight' : ''}`}
                  >
                    <div className="menu-list-info">
                      <strong>{o.receiptId || o.id}</strong>
                      <span className="menu-list-meta">{new Date(o.createdAt).toLocaleString('id-ID')}</span>
                      <span className="menu-list-desc">
                        {o.items.map((it) => `${it.name} x${it.qty}`).join(', ')}
                      </span>
                    </div>
                    <div className="menu-list-actions">
                      <strong>{formatIDR(o.total)}</strong>
                      <button type="button" onClick={() => setSelectedReceipt(o)}>Detail</button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="pagination-bar">
                <button type="button" className="status-btn" disabled={txPage <= 1} onClick={() => setTxPage((p) => Math.max(1, p - 1))}>
                  Prev
                </button>
                <span className="queue-summary-label">Page {txPage} / {totalTxPages}</span>
                <button type="button" className="status-btn" disabled={txPage >= totalTxPages} onClick={() => setTxPage((p) => Math.min(totalTxPages, p + 1))}>
                  Next
                </button>
              </div>
              {financeFilter === 'today' && (
                <div className="menu-list">
                  {todayTransactions.map((o) => (
                    <div key={`today-${o.id}`} className="menu-list-item">
                      <div className="menu-list-info">
                        <strong>Receipt {o.receiptId || o.id}</strong>
                        <span className="menu-list-desc">{o.items.map((it) => `${it.name} x${it.qty}`).join(', ')}</span>
                      </div>
                      <strong>{formatIDR(o.total)}</strong>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
          {financeTab === 'bestSelling' && (
            <>
              <h3 className="sidebar-label">Best Selling 30 Hari</h3>
              <div className="menu-list">
                {bestSelling30.map(([name, qty]) => (
                  <div key={name} className="menu-list-item">
                    <span>{name}</span>
                    <strong>{qty} terjual</strong>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
      {tab === 'settings' && (
        <div className="menu-section settings-panel">
          <div className="queue-summary">
            <span className="queue-summary-label">Supabase:</span>
            <strong>{isSupabaseEnabled ? t.supabaseOn : t.supabaseOff}</strong>
          </div>
          <div className="settings-row">
            <button
              type="button"
              className="status-btn active"
              disabled={isMigrating || !isSupabaseEnabled}
              onClick={handleMigrateLocalToSupabase}
            >
              {isMigrating ? t.migrating : t.migrate}
            </button>
          </div>
          <div className="settings-row">
            <Link to="/changelog" className="status-btn">
              {t.openChangelog} {CHANGELOG_VERSION}
            </Link>
          </div>
        </div>
      )}
      {selectedReceipt && (
        <div className="modal-overlay" onClick={() => setSelectedReceipt(null)}>
          <div className="receipt-modal" onClick={(e) => e.stopPropagation()}>
            <div className="receipt-head">
              <h3>Mini Receipt</h3>
              <button type="button" className="status-btn" onClick={() => setSelectedReceipt(null)}>Tutup</button>
            </div>
            <p className="menu-list-meta">Receipt: {selectedReceipt.receiptId || selectedReceipt.id}</p>
            <p className="menu-list-meta">{new Date(selectedReceipt.createdAt).toLocaleString('id-ID')}</p>
            <ul className="receipt-items">
              {selectedReceipt.items.map((it) => (
                <li key={`${selectedReceipt.id}-${it.id}`}>
                  <span>{it.name} x{it.qty}</span>
                  <strong>{formatIDR(it.price * it.qty)}</strong>
                </li>
              ))}
            </ul>
            <div className="receipt-total">
              <span>Total</span>
              <strong>{formatIDR(selectedReceipt.total)}</strong>
            </div>
          </div>
        </div>
      )}
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.message}
        </div>
      )}
    </AppLayout>
  )
}
