import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMenu, useOrders, usePromotions } from '../hooks/useLocalStorage'
import { getNextQueueNumber, countPeopleInFront } from '../data/menuData'
import { CATEGORIES } from '../data/menuData'
import { AppLayout } from '../components/AppLayout'
import { MenuCard } from '../components/MenuCard'
import { Cart } from '../components/Cart'
import { QRISPayment } from '../components/QRISPayment'
import { QueueBadge } from '../components/QueueBadge'
import { formatIDR } from '../utils/formatIDR'

export function BuyerPage({ locale = 'id', setLocale }) {
  const t = {
    id: {
      home: 'Home',
      buyer: 'Buyer',
      menu: 'Menu',
      booking: 'Booking Saya',
      category: 'Kategori',
      allMenu: 'Semua Menu',
      food: 'Makanan',
      snacks: 'Camilan',
      drinks: 'Minuman',
      waiting: 'Menunggu',
      ready: 'Siap',
      progress: 'Progress',
      complete: 'Selesai',
      merchant: 'Merchant',
      merchantAccess: 'Merchant Access',
      pinPrompt: 'Masukkan PIN untuk membuka panel merchant',
      pinError: 'PIN salah. Coba lagi.',
      enter: 'Masuk',
      cancel: 'Batal',
      search: 'Cari menu...',
      add: 'Tambah',
      sold: 'terjual / 30 hari',
      bestSeller: 'Best Seller',
      activePromo: 'Promo aktif',
      noBooking: 'Belum ada booking.',
      paid: 'Paid',
      pending: 'Pending',
      waitEstimate: 'Estimasi tunggu',
      peopleAhead: 'orang di depan Anda',
      alreadyPaid: 'Saya Sudah Bayar',
      readyPickup: 'Siap diambil',
      completedLabel: 'Selesai',
      payLabel: 'Bayar',
      minuteLabel: 'menit',
      checkoutConfirm: 'Konfirmasi Checkout',
      subtotal: 'Subtotal',
      discount: 'Diskon Promo',
      totalPay: 'Total Bayar',
      proceedPay: 'Lanjut Bayar',
      backCart: 'Kembali ke Keranjang',
      confirmPaid: 'Saya Sudah Bayar',
      estimatedCook: 'Estimasi masak',
      promoDay: 'Hari',
      allDays: 'Setiap Hari',
      weekday: 'Weekday',
      weekend: 'Weekend',
      queueReceived: 'Pesanan diterima!',
      orderAgain: 'Pesan lagi',
      pickupDone: 'Saya Sudah Ambil',
      readyMessage: 'Terima kasih sudah menunggu. Selamat menikmati makanan Anda!',
    },
    en: {
      home: 'Home',
      buyer: 'Buyer',
      menu: 'Menu',
      booking: 'My Booking',
      category: 'Category',
      allMenu: 'All Menu',
      food: 'Food',
      snacks: 'Snacks',
      drinks: 'Drinks',
      waiting: 'Waiting',
      ready: 'Ready',
      progress: 'Progress',
      complete: 'Complete',
      merchant: 'Merchant',
      merchantAccess: 'Merchant Access',
      pinPrompt: 'Enter PIN to open merchant panel',
      pinError: 'Wrong PIN. Try again.',
      enter: 'Enter',
      cancel: 'Cancel',
      search: 'Search menu...',
      add: 'Add',
      sold: 'sold / 30 days',
      bestSeller: 'Best Seller',
      activePromo: 'Active promo',
      noBooking: 'No booking yet.',
      paid: 'Paid',
      pending: 'Pending',
      waitEstimate: 'Estimated wait',
      peopleAhead: 'people ahead of you',
      alreadyPaid: 'I have paid',
      readyPickup: 'Ready for pickup',
      completedLabel: 'Completed',
      payLabel: 'Pay',
      minuteLabel: 'min',
      checkoutConfirm: 'Checkout Confirmation',
      subtotal: 'Subtotal',
      discount: 'Promo Discount',
      totalPay: 'Total to Pay',
      proceedPay: 'Proceed to Pay',
      backCart: 'Back to Cart',
      confirmPaid: 'I Have Paid',
      estimatedCook: 'Cooking estimate',
      promoDay: 'Day',
      allDays: 'Every Day',
      weekday: 'Weekday',
      weekend: 'Weekend',
      queueReceived: 'Order received!',
      orderAgain: 'Order again',
      pickupDone: 'I Have Picked Up',
      readyMessage: 'Thanks for waiting. Enjoy your meal!',
    },
  }[locale]
  const navigate = useNavigate()
  const { menu } = useMenu()
  const { orders, addOrder, updateOrderPaymentStatus, updateOrderStatus } = useOrders()
  const { promotions } = usePromotions()
  const [buyerTab, setBuyerTab] = useState('menu')
  const [category, setCategory] = useState('all')
  const [bookingFilter, setBookingFilter] = useState('progress')
  const [search, setSearch] = useState('')
  const [cart, setCart] = useState([])
  const [checkoutDraft, setCheckoutDraft] = useState(null)
  const [checkoutOrder, setCheckoutOrder] = useState(null)
  const [now, setNow] = useState(Date.now())
  const [promoIndex, setPromoIndex] = useState(0)
  const [showMerchantGate, setShowMerchantGate] = useState(false)
  const [merchantPin, setMerchantPin] = useState('')
  const [pinError, setPinError] = useState('')

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  const buyerSidebar = (
    <>
      <Link to="/" className="sidebar-link">← {t.home}</Link>
      <div className="sidebar-divider" />
      <nav className="sidebar-nav">
        <span className="sidebar-label">{t.buyer}</span>
        <button
          type="button"
          className={`sidebar-link ${buyerTab === 'booking' ? 'active' : ''}`}
          onClick={() => setBuyerTab('booking')}
        >
          {t.booking}
        </button>
        <span className="sidebar-label">{t.category}</span>
        <button
          type="button"
          className={`sidebar-link ${buyerTab === 'menu' && category === 'all' ? 'active' : ''}`}
          onClick={() => {
            setCategory('all')
            setBuyerTab('menu')
          }}
        >
          {t.allMenu}
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`sidebar-link ${buyerTab === 'menu' && category === cat.id ? 'active' : ''}`}
            onClick={() => {
              setCategory(cat.id)
              setBuyerTab('menu')
            }}
          >
            {t[cat.id] || cat.label}
          </button>
        ))}
      </nav>
    </>
  )

  const verifyMerchantPin = () => {
    if (merchantPin === '123456') {
      setShowMerchantGate(false)
      setMerchantPin('')
      setPinError('')
      navigate('/merchant')
      return
    }
    setPinError(t.pinError)
  }

  const paidIn30Days = useMemo(() => {
    const t30 = Date.now() - 30 * 24 * 60 * 60 * 1000
    return orders.filter((o) => o.paymentStatus === 'paid' && new Date(o.createdAt).getTime() >= t30)
  }, [orders])

  const soldMap = useMemo(() => {
    const map = new Map()
    paidIn30Days.forEach((o) => {
      o.items.forEach((it) => map.set(it.id, (map.get(it.id) || 0) + it.qty))
    })
    return map
  }, [paidIn30Days])
  const paidIn7Days = useMemo(() => {
    const t7 = Date.now() - 7 * 24 * 60 * 60 * 1000
    return orders.filter((o) => o.paymentStatus === 'paid' && new Date(o.createdAt).getTime() >= t7)
  }, [orders])
  const topSellerRankMap = useMemo(() => {
    const map = new Map()
    paidIn7Days.forEach((o) => {
      o.items.forEach((it) => map.set(it.id, (map.get(it.id) || 0) + it.qty))
    })
    const top3 = Array.from(map.entries()).sort((a, b) => b[1] - a[1]).slice(0, 3)
    return new Map(top3.map(([id], idx) => [id, idx + 1]))
  }, [paidIn7Days])
  const isInPromoTime = (promo) => {
    if (!promo.startTime || !promo.endTime) return true
    const nowDate = new Date()
    const hhmm = `${String(nowDate.getHours()).padStart(2, '0')}:${String(nowDate.getMinutes()).padStart(2, '0')}`
    return hhmm >= promo.startTime && hhmm <= promo.endTime
  }

  const isInPromoDay = (promo) => {
    const day = new Date().getDay()
    const weekend = day === 0 || day === 6
    if (promo.appliesOn === 'weekday') return !weekend
    if (promo.appliesOn === 'weekend') return weekend
    return true
  }

  const getPromoDayLabel = (dayType) => {
    if (dayType === 'weekday') return t.weekday
    if (dayType === 'weekend') return t.weekend
    return t.allDays
  }
  const activePromotions = useMemo(
    () => promotions.filter((p) => p.active && isInPromoTime(p) && isInPromoDay(p)),
    [promotions]
  )
  useEffect(() => {
    if (activePromotions.length <= 1) return
    const timer = setInterval(() => {
      setPromoIndex((cur) => (cur + 1) % activePromotions.length)
    }, 3500)
    return () => clearInterval(timer)
  }, [activePromotions.length])
  useEffect(() => {
    if (promoIndex >= activePromotions.length) setPromoIndex(0)
  }, [promoIndex, activePromotions.length])

  const filteredMenu = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    return menu
      .filter((m) => category === 'all' || m.category === category)
      .filter((m) => !keyword || m.name.toLowerCase().includes(keyword) || (m.description || '').toLowerCase().includes(keyword))
      .map((m) => {
        const promo = promotions.find((p) => {
          if (!p.active || !isInPromoTime(p) || !isInPromoDay(p)) return false
          if (p.targetType === 'all') return true
          if (p.targetType === 'multiple') return Array.isArray(p.targetMenuIds) && p.targetMenuIds.includes(m.id)
          return p.targetMenuId === m.id
        })
        return {
          ...m,
          sold30: soldMap.get(m.id) || 0,
          topSellerRank: topSellerRankMap.get(m.id) || null,
          promoLabel: promo ? (promo.type === 'percent' ? `${promo.value}%` : formatIDR(promo.value)) : null,
          addLabel: t.add,
          bestSellerLabel: t.bestSeller,
          activePromoLabel: t.activePromo,
          salesLabel: t.sold,
        }
      })
  }, [menu, category, search, soldMap, promotions, topSellerRankMap, t.add, t.bestSeller, t.activePromo, t.sold])

  const myBookings = useMemo(() => {
    return orders.filter((o) => !o.isMock).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }, [orders])

  const bookingGroups = useMemo(() => {
    const waiting = []
    const ready = []
    const complete = []
    myBookings.forEach((order) => {
      if (order.status === 'completed') complete.push(order)
      else if (order.status === 'ready') ready.push(order)
      else waiting.push(order)
    })
    return { waiting, ready, complete }
  }, [myBookings])

  const addToCart = (item) => {
    setCart((c) => {
      const found = c.find((x) => x.item.id === item.id)
      if (found) {
        return c.map((x) => (x.item.id === item.id ? { ...x, qty: x.qty + 1 } : x))
      }
      return [...c, { item, qty: 1 }]
    })
  }

  const updateQty = (itemId, qty) => {
    if (qty <= 0) return setCart((c) => c.filter((x) => x.item.id !== itemId))
    setCart((c) =>
      c.map((x) =>
        x.item.id === itemId ? { ...x, qty } : x
      )
    )
  }

  const removeFromCart = (itemId) => {
    setCart((c) => c.filter((x) => x.item.id !== itemId))
  }

  const getDiscountPerUnit = (item, promo) => {
    if (!promo) return 0
    if (promo.type === 'percent') return Math.floor((item.price * promo.value) / 100)
    return Math.min(item.price, promo.value || 0)
  }

  const buildCheckoutDraft = (items) => {
    const subtotal = items.reduce((sum, { item, qty }) => sum + (item.price * qty), 0)
    const discountRows = items.map(({ item, qty }) => {
      const promo = promotions.find((p) => {
        if (!p.active || !isInPromoTime(p) || !isInPromoDay(p)) return false
        if (p.targetType === 'all') return true
        if (p.targetType === 'multiple') return Array.isArray(p.targetMenuIds) && p.targetMenuIds.includes(item.id)
        return p.targetMenuId === item.id
      })
      const discountPerUnit = getDiscountPerUnit(item, promo)
      return {
        itemId: item.id,
        itemName: item.name,
        qty,
        promoTitle: promo?.title,
        discount: discountPerUnit * qty,
      }
    }).filter((r) => r.discount > 0)
    const discountTotal = discountRows.reduce((sum, row) => sum + row.discount, 0)
    const totalPayable = Math.max(0, subtotal - discountTotal)
    const estimatedMinutes = items.reduce(
      (sum, { item, qty }) => sum + (item.cookMinutes || 5) * qty,
      0
    )
    return {
      items,
      subtotal,
      discountRows,
      discountTotal,
      totalPayable,
      estimatedMinutes,
    }
  }

  const handleCheckout = (items) => {
    setCheckoutDraft(buildCheckoutDraft(items))
  }

  const updateCheckoutQty = (itemId, qty) => {
    if (!checkoutDraft) return
    const nextItems = qty <= 0
      ? checkoutDraft.items.filter((x) => x.item.id !== itemId)
      : checkoutDraft.items.map((x) => (
        x.item.id === itemId ? { ...x, qty } : x
      ))
    if (nextItems.length === 0) {
      setCheckoutDraft(null)
      return
    }
    setCheckoutDraft(buildCheckoutDraft(nextItems))
  }

  const confirmPayment = () => {
    if (!checkoutDraft) return
    const queueNumber = getNextQueueNumber()
    const order = {
      id: String(Date.now()),
      receiptId: `RCP-${Date.now().toString().slice(-6)}`,
      queueNumber,
      items: checkoutDraft.items.map(({ item, qty }) => ({ ...item, qty })),
      subtotal: checkoutDraft.subtotal,
      discount: checkoutDraft.discountTotal,
      total: checkoutDraft.totalPayable,
      status: 'pending',
      paymentStatus: 'paid',
      createdBy: 'buyer',
      createdAt: new Date().toISOString(),
      estimatedMinutes: checkoutDraft.estimatedMinutes,
    }
    addOrder(order)
    setCheckoutOrder(order)
    setCheckoutDraft(null)
    setBuyerTab('booking')
    setCart([])
  }

  const resetCheckout = () => setCheckoutOrder(null)

  const getCountdown = (order) => {
    if (order.status === 'ready') return t.readyPickup
    if (order.status === 'completed') return t.completedLabel
    const endAt = new Date(order.createdAt).getTime() + (order.estimatedMinutes || 0) * 60000
    const diff = Math.max(0, endAt - now)
    const mins = Math.max(1, Math.ceil(diff / 60000))
    return `~${mins} ${t.minuteLabel}`
  }

  const getBookingCardClass = (order) => {
    if (order.status === 'ready') return 'booking-card-ready'
    if (order.status === 'completed') return 'booking-card-complete'
    if (order.status === 'preparing') return 'booking-card-preparing'
    return 'booking-card-waiting'
  }

  if (checkoutDraft) {
    return (
      <AppLayout topBarTitle={t.checkoutConfirm} sidebar={buyerSidebar}>
        <div className="checkout-success">
          <div className="success-card checkout-confirm-card">
            <h2 className="checkout-title">{t.checkoutConfirm}</h2>
            <p className="checkout-subtitle">Review your order and adjust quantity before payment.</p>
            <ul className="checkout-items">
              {checkoutDraft.items.map(({ item, qty }) => (
                <li key={item.id}>
                  <div className="checkout-item-main">
                    <span className="checkout-item-name">{item.name}</span>
                    <div className="checkout-item-qty">
                      <button
                        type="button"
                        className="checkout-qty-btn"
                        onClick={() => updateCheckoutQty(item.id, qty - 1)}
                      >
                        −
                      </button>
                      <span className="checkout-qty-value">{qty}</span>
                      <button
                        type="button"
                        className="checkout-qty-btn"
                        onClick={() => updateCheckoutQty(item.id, qty + 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <strong className="checkout-item-price">{formatIDR(item.price * qty)}</strong>
                </li>
              ))}
            </ul>
            <div className="checkout-summary">
              <p><span>{t.subtotal}</span><strong>{formatIDR(checkoutDraft.subtotal)}</strong></p>
              <p><span>{t.discount}</span><strong>- {formatIDR(checkoutDraft.discountTotal)}</strong></p>
              <p><span>{t.totalPay}</span><strong>{formatIDR(checkoutDraft.totalPayable)}</strong></p>
              <p><span>{t.estimatedCook}</span><strong>~{checkoutDraft.estimatedMinutes} {t.minuteLabel}</strong></p>
            </div>
            {checkoutDraft.discountRows.length > 0 && (
              <div className="checkout-discount-list">
                {checkoutDraft.discountRows.map((row) => (
                  <p key={`${row.itemId}-${row.promoTitle}`}>
                    {row.itemName}: -{formatIDR(row.discount)} ({row.promoTitle})
                  </p>
                ))}
              </div>
            )}
            <QRISPayment
              amount={checkoutDraft.totalPayable}
              orderId={`draft-${Date.now()}`}
              size={170}
            />
            <div className="checkout-actions">
              <button className="status-btn checkout-back-btn" type="button" onClick={() => setCheckoutDraft(null)}>
                {t.backCart}
              </button>
              <button className="btn-primary checkout-pay-btn" onClick={confirmPayment}>
                {t.confirmPaid}
              </button>
            </div>
          </div>
        </div>
      </AppLayout>
    )
  }

  if (checkoutOrder) {
    return (
      <AppLayout topBarTitle="Pesanan" sidebar={buyerSidebar}>
        <div className="checkout-success">
          <div className="success-card">
            <div className="success-icon">✓</div>
            <h2>{t.queueReceived}</h2>
            <QueueBadge queueNumber={checkoutOrder.queueNumber} />
            <p className="success-people-ahead">
              {countPeopleInFront(orders, checkoutOrder.queueNumber)} orang di depan Anda
            </p>
            <p className="success-eta">
              Perkiraan siap: ~{checkoutOrder.estimatedMinutes} menit
            </p>
            <p className="success-total">
              Total: {formatIDR(checkoutOrder.total)}
            </p>
            <QRISPayment
              amount={checkoutOrder.total}
              orderId={checkoutOrder.id}
              size={180}
            />
            <button className="btn-primary" onClick={resetCheckout}>
              {t.orderAgain}
            </button>
          </div>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout
      topBarTitle="Pilih Menu"
      sidebar={buyerSidebar}
      topBarActions={(
        <>
          <button
            type="button"
            className="merchant-toggle-btn"
            onClick={() => setLocale?.(locale === 'id' ? 'en' : 'id')}
          >
            {locale === 'id' ? 'EN' : 'ID'}
          </button>
          <button type="button" className="merchant-toggle-btn" onClick={() => setShowMerchantGate(true)}>
            {t.merchant}
          </button>
        </>
      )}
    >
      <div className="relative pb-[120px] sm:pb-[116px]">
        {buyerTab === 'menu' && (
          <>
            {activePromotions.length > 0 && (
              <div className="mb-4 grid grid-cols-[auto_1fr_auto] items-center gap-2 sm:gap-2.5">
                {activePromotions.length > 1 ? (
                  <button
                    type="button"
                    className="rounded-lg border border-white/15 bg-transparent px-3 py-1.5 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
                    onClick={() => setPromoIndex((cur) => (cur - 1 + activePromotions.length) % activePromotions.length)}
                  >
                    ‹
                  </button>
                ) : <span />}
                {(() => {
                  const promo = activePromotions[promoIndex]
                  return (
                    <div key={promo.id} className="flex flex-col overflow-hidden rounded-xl border border-amber-300/45 bg-gradient-to-br from-amber-300/25 to-amber-300/10">
                      {promo.image && (
                        <div className="aspect-[2/1] w-full overflow-hidden bg-black/20">
                          <img src={promo.image} alt="" className="h-full w-full object-cover" onError={(e) => { e.target.style.display = 'none' }} />
                        </div>
                      )}
                      <div className="p-3.5">
                        <strong className="mb-1 block text-base">{promo.title}</strong>
                        <p className="mt-1 text-sm text-slate-300">{promo.description}</p>
                        <p className="mt-1 text-xs text-amber-100">
                          {promo.targetType === 'single'
                            ? `Menu: ${(menu.find((m) => m.id === promo.targetMenuId)?.name) || '-'}`
                            : promo.targetType === 'multiple'
                              ? `Menu: ${Array.isArray(promo.targetMenuIds) ? promo.targetMenuIds.length : 0} pilihan`
                              : 'Menu: Semua'}
                        </p>
                        {(promo.startTime && promo.endTime) && (
                          <p className="mt-1 text-xs text-amber-100">Jam {promo.startTime} - {promo.endTime}</p>
                        )}
                        {promo.appliesOn && (
                          <p className="mt-1 text-xs text-amber-100">{t.promoDay}: {getPromoDayLabel(promo.appliesOn)}</p>
                        )}
                        <span className="mt-2 inline-block rounded-full bg-white px-2 py-1 text-xs font-bold text-amber-700">
                          {promo.type === 'percent' ? `${promo.value}% OFF` : `${formatIDR(promo.value)} OFF`}
                        </span>
                      </div>
                    </div>
                  )
                })()}
                {activePromotions.length > 1 ? (
                  <button
                    type="button"
                    className="rounded-lg border border-white/15 bg-transparent px-3 py-1.5 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
                    onClick={() => setPromoIndex((cur) => (cur + 1) % activePromotions.length)}
                  >
                    ›
                  </button>
                ) : <span />}
              </div>
            )}
            <input
              className="mb-4 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-2.5 text-sm text-white sm:px-4 sm:py-3"
              placeholder={t.search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="grid grid-cols-1 gap-3 pb-4 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
              {filteredMenu.map((item) => (
                <MenuCard key={item.id} item={item} onAdd={addToCart} />
              ))}
            </div>

            <aside className="fixed right-0 bottom-0 left-0 border-t border-white/10 bg-[#0f1419f2] px-3 py-3 backdrop-blur-xl sm:px-5">
              <Cart
                items={cart}
                onUpdateQty={updateQty}
                onRemove={removeFromCart}
                onCheckout={handleCheckout}
                compact
              />
            </aside>
          </>
        )}

        {buyerTab === 'booking' && (
          <div className="booking-list">
            <div className="finance-tabs">
              <button
                type="button"
                className={`merchant-tab ${bookingFilter === 'progress' ? 'active' : ''}`}
                onClick={() => setBookingFilter('progress')}
              >
                {t.progress} ({bookingGroups.waiting.length + bookingGroups.ready.length})
              </button>
              <button
                type="button"
                className={`merchant-tab ${bookingFilter === 'complete' ? 'active' : ''}`}
                onClick={() => setBookingFilter('complete')}
              >
                {t.complete} ({bookingGroups.complete.length})
              </button>
            </div>
            {bookingFilter === 'progress' && (
              <>
                <section className="booking-section">
                  <h3 className="sidebar-label">{t.waiting} ({bookingGroups.waiting.length})</h3>
                  {bookingGroups.waiting.length === 0 && <p className="empty-state">{t.noBooking}</p>}
                  {bookingGroups.waiting.map((order) => (
                    <article key={order.id} className={`booking-card ${getBookingCardClass(order)}`}>
                      <div className="booking-head">
                        <QueueBadge queueNumber={order.queueNumber} />
                        <span className={`booking-status ${order.status === 'preparing' ? 'booking-status-preparing' : 'booking-status-waiting'}`}>
                          {order.status === 'preparing' ? t.progress : t.waiting}
                        </span>
                      </div>
                      <p className="booking-countdown">{t.waitEstimate}: {getCountdown(order)}</p>
                      <p className="booking-ahead">{countPeopleInFront(orders, order.queueNumber)} {t.peopleAhead}</p>
                      <p className="booking-total">{formatIDR(order.total)}</p>
                      {order.paymentStatus !== 'paid' && (
                        <div className="booking-pay">
                          <QRISPayment amount={order.total} orderId={order.id} size={120} />
                          <button className="btn-primary" onClick={() => updateOrderPaymentStatus(order.id, 'paid')}>
                            {t.alreadyPaid}
                          </button>
                        </div>
                      )}
                    </article>
                  ))}
                </section>
                <section className="booking-section">
                  <h3 className="sidebar-label">{t.ready} ({bookingGroups.ready.length})</h3>
                  {bookingGroups.ready.length === 0 && <p className="empty-state">{t.noBooking}</p>}
                  {bookingGroups.ready.map((order) => (
                    <article key={order.id} className="booking-card booking-card-ready">
                      <div className="booking-head">
                        <QueueBadge queueNumber={order.queueNumber} />
                        <span className="booking-status booking-status-ready">{t.ready}</span>
                      </div>
                      <p className="booking-ready-message">{t.readyMessage}</p>
                      <p className="booking-total">{formatIDR(order.total)}</p>
                      <button className="btn-primary" onClick={() => updateOrderStatus(order.id, 'completed')}>
                        {t.pickupDone}
                      </button>
                    </article>
                  ))}
                </section>
              </>
            )}
            {bookingFilter === 'complete' && (
              <>
                {bookingGroups.complete.length === 0 && <p className="empty-state">{t.noBooking}</p>}
                {bookingGroups.complete.map((order) => (
                  <article key={order.id} className={`booking-card ${getBookingCardClass(order)}`}>
                    <div className="booking-head">
                      <QueueBadge queueNumber={order.queueNumber} />
                      <span className="booking-status booking-status-complete">{t.complete}</span>
                    </div>
                    <p className="booking-total">{formatIDR(order.total)}</p>
                  </article>
                ))}
              </>
            )}
          </div>
        )}
      </div>
      {showMerchantGate && (
        <div className="modal-overlay" onClick={() => setShowMerchantGate(false)}>
          <div className="receipt-modal pin-modal" onClick={(e) => e.stopPropagation()}>
            <h3>{t.merchantAccess}</h3>
            <p>{t.pinPrompt}</p>
            <input
              className="menu-search"
              type="password"
              placeholder="PIN"
              value={merchantPin}
              onChange={(e) => setMerchantPin(e.target.value)}
            />
            {pinError && <p className="form-error">{pinError}</p>}
            <div className="menu-form-actions">
              <button className="status-btn active" type="button" onClick={verifyMerchantPin}>
                {t.enter}
              </button>
              <button className="status-btn" type="button" onClick={() => setShowMerchantGate(false)}>
                {t.cancel}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
