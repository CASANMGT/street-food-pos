import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMenu, useOrders, usePromotions } from '../hooks/useLocalStorage'
import { CATEGORIES, STORAGE_KEYS, MOCK_ORDERS } from '../data/menuData'
import { AppLayout } from '../components/AppLayout'
import { QRISPayment } from '../components/QRISPayment'
import { QueueBadge } from '../components/QueueBadge'
import { formatIDR } from '../utils/formatIDR'
import { isSupabaseEnabled } from '../services/supabaseClient'
import { supabaseStore } from '../services/supabaseStore'
import { LATEST_CHANGELOG_VERSION } from '../data/changelogData'

export function MerchantPage({ locale = 'id', setLocale }) {
  const CHANGELOG_VERSION = LATEST_CHANGELOG_VERSION
  const PROMO_TIME_PRESETS = {
    allDay: { label: 'All Day', start: null, end: null },
    morning: { label: 'Morning (08:00-11:00)', start: '08:00', end: '11:00' },
    lunch: { label: 'Lunch (11:00-14:00)', start: '11:00', end: '14:00' },
    teaTime: { label: 'Tea Time (14:00-17:00)', start: '14:00', end: '17:00' },
    night: { label: 'Night (20:00-22:00)', start: '20:00', end: '22:00' },
    custom: { label: 'Set Your Own', start: null, end: null },
  }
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
  const [financeTab, setFinanceTab] = useState('transactions')
  const [selectedAnalyticsDay, setSelectedAnalyticsDay] = useState(null)
  const [financeDateFrom, setFinanceDateFrom] = useState('')
  const [financeDateTo, setFinanceDateTo] = useState('')
  const [financeRangePreset, setFinanceRangePreset] = useState('last7')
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
    timePreset: 'allDay',
    startTime: '',
    endTime: '',
    appliesOn: 'all',
    targetType: 'all',
    targetMenuId: '',
    targetMenuIds: [],
    image: '',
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
  const readImageAsDataUrl = (file, onDone) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : ''
      onDone(result)
    }
    reader.readAsDataURL(file)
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

  const toLocalDayKey = (input) => {
    const d = new Date(input)
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }

  const last7dStart = useMemo(() => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() - 6)
    return d.getTime()
  }, [])
  const paidTransactions = orders
    .filter((o) => o.paymentStatus === 'paid' && new Date(o.createdAt).getTime() >= last7dStart)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  const paidTransactionsMock = MOCK_ORDERS
    .filter((o) => o.paymentStatus === 'paid' && new Date(o.createdAt).getTime() >= last7dStart)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  const financeBaseOrders = paidTransactions.length > 0 ? paidTransactions : paidTransactionsMock
  const isUsingMockFinanceData = paidTransactions.length === 0 && paidTransactionsMock.length > 0
  const earliest7dKey = useMemo(() => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() - 6)
    return toLocalDayKey(d)
  }, [])
  const latest7dKey = useMemo(() => toLocalDayKey(new Date()), [])

  const getDateKeyOffset = (offsetDays) => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() + offsetDays)
    return toLocalDayKey(d)
  }

  useEffect(() => {
    if (!financeDateFrom) setFinanceDateFrom(earliest7dKey)
    if (!financeDateTo) setFinanceDateTo(latest7dKey)
  }, [financeDateFrom, financeDateTo, earliest7dKey, latest7dKey])

  useEffect(() => {
    if (!financeDateFrom || !financeDateTo) return
    const todayKey = getDateKeyOffset(0)
    const yesterdayKey = getDateKeyOffset(-1)
    if (financeDateFrom === todayKey && financeDateTo === todayKey) {
      setFinanceRangePreset('today')
    } else if (financeDateFrom === yesterdayKey && financeDateTo === yesterdayKey) {
      setFinanceRangePreset('yesterday')
    } else if (financeDateFrom === earliest7dKey && financeDateTo === latest7dKey) {
      setFinanceRangePreset('last7')
    } else {
      setFinanceRangePreset('custom')
    }
  }, [financeDateFrom, financeDateTo, earliest7dKey, latest7dKey])

  const financeOrders = useMemo(() => {
    const fromMs = financeDateFrom ? new Date(`${financeDateFrom}T00:00:00`).getTime() : null
    const toMs = financeDateTo ? new Date(`${financeDateTo}T23:59:59.999`).getTime() : null
    return financeBaseOrders.filter((o) => {
      const t = new Date(o.createdAt).getTime()
      if (fromMs != null && t < fromMs) return false
      if (toMs != null && t > toMs) return false
      return true
    })
  }, [financeBaseOrders, financeDateFrom, financeDateTo])

  const bestSelling7 = useMemo(() => {
    const map = new Map()
    financeOrders.forEach((o) => o.items.forEach((it) => map.set(it.name, (map.get(it.name) || 0) + it.qty)))
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]).slice(0, 10)
  }, [financeOrders])

  const analyticsDaily = useMemo(() => {
    const days = 7
    const bucket = Array.from({ length: days }, (_, idx) => {
      const d = new Date()
      d.setHours(0, 0, 0, 0)
      d.setDate(d.getDate() - idx)
      const key = toLocalDayKey(d)
      return {
        key,
        label: d.toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-US', { day: '2-digit', month: '2-digit' }),
        revenue: 0,
        tx: 0,
      }
    })
    const byKey = new Map(bucket.map((b) => [b.key, b]))
    financeOrders.forEach((o) => {
      const dayKey = toLocalDayKey(o.createdAt)
      const b = byKey.get(dayKey)
      if (!b) return
      b.revenue += o.total
      b.tx += 1
    })
    return bucket
  }, [financeOrders, locale])

  const revenueSeries = analyticsDaily.map((d) => d.revenue)
  const txSeries = analyticsDaily.map((d) => d.tx)
  const toVisibleBarHeight = (value, series) => {
    if (value <= 0) return 8
    const nonZero = series.filter((v) => v > 0)
    if (nonZero.length <= 1) return 70
    const min = Math.min(...nonZero)
    const max = Math.max(...nonZero)
    if (max === min) return 70
    const normalized = (value - min) / (max - min)
    return Math.round(30 + normalized * 70)
  }
  const filteredFinanceOrders = useMemo(() => {
    if (!selectedAnalyticsDay) return financeOrders
    return financeOrders.filter((o) => toLocalDayKey(o.createdAt) === selectedAnalyticsDay)
  }, [financeOrders, selectedAnalyticsDay])
  const selectedDayLabel = useMemo(
    () => analyticsDaily.find((d) => d.key === selectedAnalyticsDay)?.label || null,
    [analyticsDaily, selectedAnalyticsDay]
  )
  const selectedAnalyticsPoint = useMemo(
    () => analyticsDaily.find((d) => d.key === selectedAnalyticsDay) || null,
    [analyticsDaily, selectedAnalyticsDay]
  )
  const perPage = 5
  const totalTxPages = Math.max(1, Math.ceil(filteredFinanceOrders.length / perPage))
  const pagedTransactions = filteredFinanceOrders.slice((txPage - 1) * perPage, txPage * perPage)
  const selectedDayRevenue = selectedAnalyticsPoint?.revenue || 0
  const selectedDayTransactions = selectedAnalyticsPoint?.tx || 0
  const selectedDayAvgTicket = selectedDayTransactions > 0
    ? Math.round(selectedDayRevenue / selectedDayTransactions)
    : 0

  useEffect(() => {
    if (txPage > totalTxPages) setTxPage(totalTxPages)
  }, [txPage, totalTxPages])
  useEffect(() => {
    setTxPage(1)
  }, [selectedAnalyticsDay])
  useEffect(() => {
    if (selectedAnalyticsDay && !analyticsDaily.some((d) => d.key === selectedAnalyticsDay)) {
      setSelectedAnalyticsDay(null)
    }
  }, [selectedAnalyticsDay, analyticsDaily])

  const previewTargetMenus = useMemo(() => {
    if (promoForm.targetType === 'all') return menu
    if (promoForm.targetType === 'single') return menu.filter((m) => m.id === promoForm.targetMenuId)
    const selected = new Set(promoForm.targetMenuIds || [])
    return menu.filter((m) => selected.has(m.id))
  }, [menu, promoForm.targetType, promoForm.targetMenuId, promoForm.targetMenuIds])

  const exportTransactionsCsv = () => {
    const rows = financeOrders.map((o) => [
      o.receiptId || o.id,
      new Date(o.createdAt).toLocaleString('id-ID'),
      o.paymentStatus || '',
      o.status || '',
      o.items.map((it) => `${it.name} x${it.qty}`).join('; '),
      o.total,
    ])
    const header = ['Receipt ID', 'Date', 'Payment Status', 'Order Status', 'Items', 'Total IDR']
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'transactions-by-date.csv'
    link.click()
    URL.revokeObjectURL(url)
    showToast('CSV exported based on selected date range')
  }

  const applyFinancePreset = (preset) => {
    const todayKey = getDateKeyOffset(0)
    if (preset === 'today') {
      setFinanceDateFrom(todayKey)
      setFinanceDateTo(todayKey)
      return
    }
    if (preset === 'yesterday') {
      const yesterdayKey = getDateKeyOffset(-1)
      setFinanceDateFrom(yesterdayKey)
      setFinanceDateTo(yesterdayKey)
      return
    }
    setFinanceDateFrom(earliest7dKey)
    setFinanceDateTo(latest7dKey)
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

  const getOrderStageClass = (order) => {
    if (order.paymentStatus !== 'paid') return 'order-card-stage-pending'
    if (order.status === 'pending') return 'order-card-stage-paid'
    if (order.status === 'preparing') return 'order-card-stage-preparing'
    if (order.status === 'ready') return 'order-card-stage-ready'
    return ''
  }

  const renderOrderCard = (order, actionNode) => (
    <div key={order.id} className={`order-card ${getOrderStageClass(order)}`}>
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

  const overlapTarget = (aType, aMenu, aMenus, bType, bMenu, bMenus) => {
    if (aType === 'all' || bType === 'all') return true
    const aIds = aType === 'single'
      ? [aMenu].filter(Boolean)
      : Array.isArray(aMenus) ? aMenus : []
    const bIds = bType === 'single'
      ? [bMenu].filter(Boolean)
      : Array.isArray(bMenus) ? bMenus : []
    return aIds.some((id) => bIds.includes(id))
  }

  const overlapDay = (aDay = 'all', bDay = 'all') => {
    if (aDay === 'all' || bDay === 'all') return true
    return aDay === bDay
  }
  const resolvePromoTimeRange = (form) => {
    const preset = PROMO_TIME_PRESETS[form.timePreset]
    if (!preset || form.timePreset === 'custom') {
      return {
        startTime: form.startTime || undefined,
        endTime: form.endTime || undefined,
      }
    }
    return {
      startTime: preset.start || undefined,
      endTime: preset.end || undefined,
    }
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
                  <button className="status-btn status-btn-start-preparing status-btn-lg" onClick={() => moveOrderStatus(order.id, 'preparing')}>
                    Start Preparing
                  </button>
                )))}
              </section>
              <section className="orders-column">
                <h3>Preparing ({preparingOrders.length})</h3>
                {preparingOrders.map((order) => renderOrderCard(order, (
                  <button className="status-btn status-btn-mark-ready status-btn-lg" onClick={() => moveOrderStatus(order.id, 'ready')}>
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
        <div className="px-0 pb-8 md:px-6">
          <form
            className="mb-6 grid gap-3 rounded-2xl border border-white/10 bg-white/5 p-4
              md:grid-cols-2
              [&_input]:min-w-0 [&_input]:rounded-xl [&_input]:border [&_input]:border-white/10 [&_input]:bg-black/30 [&_input]:px-4 [&_input]:py-2.5 [&_input]:text-white
              [&_select]:min-w-0 [&_select]:rounded-xl [&_select]:border [&_select]:border-white/10 [&_select]:bg-black/30 [&_select]:px-4 [&_select]:py-2.5 [&_select]:text-white"
            onSubmit={handleAdd}
          >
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
              className="md:col-span-2"
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => readImageAsDataUrl(e.target.files?.[0], (image) => setForm((f) => ({ ...f, image })))}
              className="md:col-span-2"
            />
            <span className="text-sm text-slate-400">Recommended menu image: 1200x900 (4:3), under 500KB.</span>
            <div className="flex flex-wrap gap-2">
              <button type="submit" className="rounded-xl bg-amber-400 px-4 py-2 text-white">
                {editing ? 'Simpan' : 'Tambah'}
              </button>
              {editing && (
                <button type="button" className="rounded-xl border border-white/10 px-4 py-2 text-slate-300" onClick={resetForm}>
                  {t.cancel}
                </button>
              )}
            </div>
          </form>

          <div className="mb-4 flex items-center gap-2">
            <label className="text-sm text-slate-400">Filter: </label>
            <select
              className="rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white"
              value={menuFilter}
              onChange={(e) => setMenuFilter(e.target.value)}
            >
              <option value="all">Semua</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            {filteredMenu.map((item) => (
              <div key={item.id} className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/5 p-4">
                {item.image && (
                  <img src={item.image} alt="" className="h-14 w-14 rounded-lg object-cover" onError={(e) => { e.target.style.display = 'none' }} />
                )}
                <div className="min-w-0 flex-1">
                  <strong>{item.name}</strong>
                  {item.description && <span className="block truncate text-xs text-slate-400">{item.description}</span>}
                  <span className="text-sm text-slate-400">
                    {formatIDR(item.price)} · {item.cookMinutes} menit
                  </span>
                </div>
                <div className="flex gap-2">
                  <button type="button" className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-slate-300" onClick={() => startEdit(item)}>Edit</button>
                  <button type="button" className="rounded-lg border border-red-500/30 px-3 py-1.5 text-sm text-red-300" onClick={() => removeItem(item.id)}>Hapus</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'promotions' && (
        <div className="px-0 pb-8 md:px-6">
          <form
            className="mb-6 grid gap-3 rounded-2xl border border-white/10 bg-white/5 p-4
              md:grid-cols-2
              [&_input]:min-w-0 [&_input]:rounded-xl [&_input]:border [&_input]:border-white/10 [&_input]:bg-black/30 [&_input]:px-4 [&_input]:py-2.5 [&_input]:text-white
              [&_select]:min-w-0 [&_select]:rounded-xl [&_select]:border [&_select]:border-white/10 [&_select]:bg-black/30 [&_select]:px-4 [&_select]:py-2.5 [&_select]:text-white"
            onSubmit={(e) => {
            e.preventDefault()
            if (!promoForm.title || !promoForm.value) return
            const { startTime, endTime } = resolvePromoTimeRange(promoForm)
            if (promoForm.targetType === 'single' && !promoForm.targetMenuId) {
              setPromoError('Pilih menu target untuk promo single item.')
              return
            }
            if (promoForm.targetType === 'multiple' && (!promoForm.targetMenuIds || promoForm.targetMenuIds.length === 0)) {
              setPromoError('Pilih minimal satu menu untuk promo multiple.')
              return
            }
            const conflict = promotions.some((p) => {
              if (!p.active) return false
              return overlapTarget(
                p.targetType || 'all',
                p.targetMenuId,
                p.targetMenuIds,
                promoForm.targetType,
                promoForm.targetMenuId,
                promoForm.targetMenuIds
              )
                && overlapTime(p.startTime, p.endTime, startTime, endTime)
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
              startTime,
              endTime,
              appliesOn: promoForm.appliesOn,
              targetType: promoForm.targetType,
              targetMenuId: promoForm.targetType === 'single' ? promoForm.targetMenuId : undefined,
              targetMenuIds: promoForm.targetType === 'multiple' ? promoForm.targetMenuIds : undefined,
              image: promoForm.image || undefined,
              active: true,
            })
            showToast('Promotion created')
            setPromoForm({
              title: '',
              description: '',
              type: 'percent',
              value: '',
              timePreset: 'allDay',
              startTime: '',
              endTime: '',
              appliesOn: 'all',
              targetType: 'all',
              targetMenuId: '',
              targetMenuIds: [],
              image: '',
            })
          }}
          >
            <input type="text" placeholder="Judul promo" value={promoForm.title} onChange={(e) => setPromoForm((p) => ({ ...p, title: e.target.value }))} />
            <input type="text" placeholder="Deskripsi promo" value={promoForm.description} onChange={(e) => setPromoForm((p) => ({ ...p, description: e.target.value }))} />
            <input type="url" placeholder="URL gambar banner promo (opsional)" value={promoForm.image} onChange={(e) => setPromoForm((p) => ({ ...p, image: e.target.value }))} />
            <input type="file" accept="image/*" onChange={(e) => readImageAsDataUrl(e.target.files?.[0], (image) => setPromoForm((p) => ({ ...p, image })))} />
            <span className="text-sm text-slate-400">Recommended promo image: 1200x600 (2:1), under 500KB.</span>
            <select value={promoForm.type} onChange={(e) => setPromoForm((p) => ({ ...p, type: e.target.value }))}>
              <option value="percent">Percent</option>
              <option value="fixed">Fixed</option>
            </select>
            <input type="number" placeholder="Nilai promo" value={promoForm.value} onChange={(e) => setPromoForm((p) => ({ ...p, value: e.target.value }))} />
            <select value={promoForm.timePreset} onChange={(e) => setPromoForm((p) => ({ ...p, timePreset: e.target.value }))}>
              {Object.entries(PROMO_TIME_PRESETS).map(([key, cfg]) => (
                <option key={key} value={key}>{cfg.label}</option>
              ))}
            </select>
            {promoForm.timePreset === 'custom' && (
              <>
                <input type="time" value={promoForm.startTime} onChange={(e) => setPromoForm((p) => ({ ...p, startTime: e.target.value }))} />
                <input type="time" value={promoForm.endTime} onChange={(e) => setPromoForm((p) => ({ ...p, endTime: e.target.value }))} />
              </>
            )}
            <select value={promoForm.appliesOn} onChange={(e) => setPromoForm((p) => ({ ...p, appliesOn: e.target.value }))}>
              <option value="all">Setiap Hari</option>
              <option value="weekday">Weekday</option>
              <option value="weekend">Weekend</option>
            </select>
            <select value={promoForm.targetType} onChange={(e) => setPromoForm((p) => ({ ...p, targetType: e.target.value }))}>
              <option value="all">Semua Menu</option>
              <option value="single">Satu Menu</option>
              <option value="multiple">Multiple Menu</option>
            </select>
            {promoForm.targetType === 'single' && (
              <select value={promoForm.targetMenuId} onChange={(e) => setPromoForm((p) => ({ ...p, targetMenuId: e.target.value }))}>
                <option value="">Pilih Menu</option>
                {menu.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            )}
            {promoForm.targetType === 'multiple' && (
              <select
                multiple
                className="md:col-span-2"
                value={promoForm.targetMenuIds}
                onChange={(e) => setPromoForm((p) => ({ ...p, targetMenuIds: Array.from(e.target.selectedOptions).map((o) => o.value) }))}
              >
                {menu.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            )}
            <button type="submit" className="rounded-xl bg-amber-400 px-4 py-2 text-white">Tambah Promo</button>
          </form>
          <div className="mb-3">
            <p className="text-sm text-slate-400">Preview affected menu:</p>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {previewTargetMenus.slice(0, 5).map((m) => (
                <span key={m.id} className="rounded-full border border-amber-300/35 bg-amber-300/15 px-2 py-1 text-xs">{m.name}</span>
              ))}
              {previewTargetMenus.length === 0 && <span className="rounded-full border border-amber-300/35 bg-amber-300/15 px-2 py-1 text-xs">No menu selected</span>}
              {previewTargetMenus.length > 5 && <span className="rounded-full border border-amber-300/35 bg-amber-300/15 px-2 py-1 text-xs">+{previewTargetMenus.length - 5} more</span>}
            </div>
          </div>
          {promoError && <p className="mb-3 text-sm text-red-300">{promoError}</p>}
          <div className="flex flex-col gap-2">
            {promotions.map((p) => (
              <div key={p.id} className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/5 p-4">
                <div className="min-w-0 flex-1">
                  <strong>{p.title}</strong>
                  <span className="block truncate text-xs text-slate-400">{p.description}</span>
                  <span className="text-sm text-slate-400">
                    {p.type === 'percent' ? `${p.value}%` : formatIDR(p.value)} · {p.active ? 'Active' : 'Inactive'}
                    {p.startTime && p.endTime ? ` · ${p.startTime}-${p.endTime}` : ''}
                    {p.appliesOn ? ` · ${p.appliesOn}` : ''}
                    {p.targetType === 'single'
                      ? ` · Menu: ${(menu.find((m) => m.id === p.targetMenuId)?.name) || '-'}`
                      : p.targetType === 'multiple'
                        ? ` · Menu: ${Array.isArray(p.targetMenuIds) ? p.targetMenuIds.length : 0} selected`
                        : ' · Menu: all'}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-slate-300" onClick={() => { togglePromotion(p.id); showToast(p.active ? 'Promotion disabled' : 'Promotion enabled') }}>
                    {p.active ? 'Disable' : 'Enable'}
                  </button>
                  <button className="rounded-lg border border-red-500/30 px-3 py-1.5 text-sm text-red-300" onClick={() => { removePromotion(p.id); showToast('Promotion deleted') }}>Hapus</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'finance' && (
        <div className="px-0 pb-8 md:px-6">
          <div className="mb-3 flex gap-2">
            <button
              type="button"
              className={`rounded-xl border px-3 py-2 text-sm transition ${
                financeTab === 'transactions'
                  ? 'border-amber-300/45 bg-amber-300/20 text-amber-300'
                  : 'border-white/10 bg-transparent text-slate-400 hover:bg-white/10 hover:text-white'
              }`}
              onClick={() => setFinanceTab('transactions')}
            >
              Transactions
            </button>
            <button
              type="button"
              className={`rounded-xl border px-3 py-2 text-sm transition ${
                financeTab === 'bestSelling'
                  ? 'border-amber-300/45 bg-amber-300/20 text-amber-300'
                  : 'border-white/10 bg-transparent text-slate-400 hover:bg-white/10 hover:text-white'
              }`}
              onClick={() => setFinanceTab('bestSelling')}
            >
              Best Selling
            </button>
          </div>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <label className="text-sm text-slate-400">Range:</label>
            <div className="finance-range-presets">
              <button
                type="button"
                className={`finance-range-btn ${financeRangePreset === 'today' ? 'active' : ''}`}
                onClick={() => applyFinancePreset('today')}
              >
                Today
              </button>
              <button
                type="button"
                className={`finance-range-btn ${financeRangePreset === 'yesterday' ? 'active' : ''}`}
                onClick={() => applyFinancePreset('yesterday')}
              >
                Yesterday
              </button>
              <button
                type="button"
                className={`finance-range-btn ${financeRangePreset === 'last7' ? 'active' : ''}`}
                onClick={() => applyFinancePreset('last7')}
              >
                Last 7 Days
              </button>
            </div>
            <input
              className="rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white"
              type="date"
              value={financeDateFrom}
              onChange={(e) => setFinanceDateFrom(e.target.value)}
            />
            <input
              className="rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white"
              type="date"
              value={financeDateTo}
              onChange={(e) => setFinanceDateTo(e.target.value)}
            />
            <button type="button" className="rounded-xl bg-amber-400 px-4 py-2 text-sm text-white" onClick={exportTransactionsCsv}>
              Export CSV
            </button>
          </div>
          {financeTab === 'transactions' && (
            <>
              <div className="mb-4 rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">Analytics (last 7 days)</h3>
                </div>
                {isUsingMockFinanceData && (
                  <p className="mb-2 text-sm text-slate-400">No real paid transactions in the last 7 days. Showing mock data demo.</p>
                )}
                <div className="grid gap-3 md:grid-cols-2">
                  <section className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <h4 className="text-sm text-slate-400">Earnings</h4>
                      <span className="finance-selected-pill">
                        {selectedDayLabel ? `${selectedDayLabel}: ${formatIDR(selectedAnalyticsPoint?.revenue || 0)}` : 'Tap a bar'}
                      </span>
                    </div>
                    <div className="bar-chart">
                      {analyticsDaily.map((d) => (
                        <button
                          key={`rev-${d.key}`}
                          type="button"
                          className={`bar-group ${selectedAnalyticsDay === d.key ? 'active' : ''}`}
                          onClick={() => setSelectedAnalyticsDay((cur) => (cur === d.key ? null : d.key))}
                        >
                          {selectedAnalyticsDay === d.key && <strong className="bar-fixed-label">{formatIDR(d.revenue)}</strong>}
                          <div
                            className="bar revenue"
                            style={{ height: `${toVisibleBarHeight(d.revenue, revenueSeries)}%` }}
                            title={`${d.label}: ${formatIDR(d.revenue)} (earnings)`}
                          />
                          <span>{d.label}</span>
                        </button>
                      ))}
                    </div>
                  </section>
                  <section className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <h4 className="text-sm text-slate-400">Transactions</h4>
                      <span className="finance-selected-pill">
                        {selectedDayLabel ? `${selectedDayLabel}: ${selectedAnalyticsPoint?.tx || 0} tx` : 'Tap a bar'}
                      </span>
                    </div>
                    <div className="bar-chart">
                      {analyticsDaily.map((d) => (
                        <button
                          key={`tx-${d.key}`}
                          type="button"
                          className={`bar-group ${selectedAnalyticsDay === d.key ? 'active' : ''}`}
                          onClick={() => setSelectedAnalyticsDay((cur) => (cur === d.key ? null : d.key))}
                        >
                          {selectedAnalyticsDay === d.key && <strong className="bar-fixed-label">{d.tx} tx</strong>}
                          <div
                            className="bar tx"
                            style={{ height: `${toVisibleBarHeight(d.tx, txSeries)}%` }}
                            title={`${d.label}: ${d.tx} transaksi`}
                          />
                          <span>{d.label}</span>
                        </button>
                      ))}
                    </div>
                  </section>
                </div>
                {selectedDayLabel && (
                  <div className="mt-3 grid gap-2 rounded-xl border border-amber-300/25 bg-amber-300/10 p-3 md:grid-cols-3">
                    <div>
                      <p className="text-xs text-amber-100">Selected Day</p>
                      <strong>{selectedDayLabel}</strong>
                    </div>
                    <div>
                      <p className="text-xs text-amber-100">Selected Revenue</p>
                      <strong>{formatIDR(selectedDayRevenue)}</strong>
                    </div>
                    <div>
                      <p className="text-xs text-amber-100">Selected Transactions</p>
                      <strong>{selectedDayTransactions} · Avg {formatIDR(selectedDayAvgTicket)}</strong>
                    </div>
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-2">
                {pagedTransactions.map((o) => (
                  <div
                    key={o.id}
                    className={`flex items-center gap-4 rounded-xl border bg-white/5 p-4 ${
                      selectedAnalyticsDay === toLocalDayKey(o.createdAt)
                        ? 'border-green-400/45 shadow-[inset_0_0_0_1px_rgba(34,197,94,0.25)]'
                        : 'border-white/10'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <strong>{o.receiptId || o.id}</strong>
                      <span className="block text-sm text-slate-400">{new Date(o.createdAt).toLocaleString('id-ID')}</span>
                      <span className="block truncate text-xs text-slate-400">
                        {o.items.map((it) => `${it.name} x${it.qty}`).join(', ')}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <strong>{formatIDR(o.total)}</strong>
                      <button
                        type="button"
                        className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-slate-300"
                        onClick={() => setSelectedReceipt(o)}
                      >
                        Detail
                      </button>
                    </div>
                  </div>
                ))}
                {pagedTransactions.length === 0 && (
                  <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/5 p-4">
                    <div className="min-w-0 flex-1">
                      <strong>No transactions for selected day</strong>
                    </div>
                  </div>
                )}
              </div>
              <div className="mt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-slate-300 disabled:opacity-40"
                  disabled={txPage <= 1}
                  onClick={() => setTxPage((p) => Math.max(1, p - 1))}
                >
                  Prev
                </button>
                <span className="text-sm text-slate-400">Page {txPage} / {totalTxPages}</span>
                <button
                  type="button"
                  className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-slate-300 disabled:opacity-40"
                  disabled={txPage >= totalTxPages}
                  onClick={() => setTxPage((p) => Math.min(totalTxPages, p + 1))}
                >
                  Next
                </button>
              </div>
            </>
          )}
          {financeTab === 'bestSelling' && (
            <>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Best Selling 7 Hari</h3>
              <div className="flex flex-col gap-2">
                {bestSelling7.map(([name, qty], idx) => (
                  <div key={name} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-4">
                    <span>#{idx + 1} {name}</span>
                    <strong>{qty} terjual</strong>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
      {tab === 'settings' && (
        <div className="grid gap-3 px-0 pb-8 md:px-6">
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
            <span className="text-sm text-slate-400">Supabase:</span>
            <strong>{isSupabaseEnabled ? t.supabaseOn : t.supabaseOff}</strong>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="rounded-xl bg-amber-400 px-4 py-2 text-sm text-white disabled:cursor-not-allowed disabled:opacity-50"
              disabled={isMigrating || !isSupabaseEnabled}
              onClick={handleMigrateLocalToSupabase}
            >
              {isMigrating ? t.migrating : t.migrate}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/changelog" className="rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300">
              {t.openChangelog} {CHANGELOG_VERSION}
            </Link>
          </div>
        </div>
      )}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60" onClick={() => setSelectedReceipt(null)}>
          <div className="w-[min(520px,92vw)] rounded-2xl border border-white/10 bg-[#151d28] p-4" onClick={(e) => e.stopPropagation()}>
            <div className="mb-2 flex items-center justify-between">
              <h3>Mini Receipt</h3>
              <button
                type="button"
                className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-slate-300"
                onClick={() => setSelectedReceipt(null)}
              >
                Tutup
              </button>
            </div>
            <p className="text-sm text-slate-400">Receipt: {selectedReceipt.receiptId || selectedReceipt.id}</p>
            <p className="text-sm text-slate-400">{new Date(selectedReceipt.createdAt).toLocaleString('id-ID')}</p>
            <ul className="mt-3 border-y border-dashed border-white/10 py-3">
              {selectedReceipt.items.map((it) => (
                <li key={`${selectedReceipt.id}-${it.id}`} className="flex justify-between gap-4 py-1">
                  <span>{it.name} x{it.qty}</span>
                  <strong>{formatIDR(it.price * it.qty)}</strong>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex justify-between">
              <span>Total</span>
              <strong>{formatIDR(selectedReceipt.total)}</strong>
            </div>
          </div>
        </div>
      )}
      {toast && (
        <div className={`fixed right-5 bottom-5 z-[60] rounded-xl border px-3 py-2 text-white shadow-[0_8px_24px_rgba(0,0,0,0.28)] ${
          toast.type === 'success'
            ? 'border-green-400/45 bg-[#111827]'
            : 'border-white/15 bg-[#111827]'
        }`}>
          {toast.message}
        </div>
      )}
    </AppLayout>
  )
}
