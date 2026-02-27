import { useState, useEffect, useCallback } from 'react'
import { STORAGE_KEYS, getInitialMenu, MOCK_ORDERS, MOCK_PROMOTIONS } from '../data/menuData'
import { isSupabaseEnabled } from '../services/supabaseClient'
import { supabaseStore } from '../services/supabaseStore'

const getMaxMockQueueCounter = () => {
  return MOCK_ORDERS.reduce((max, o) => {
    const n = parseInt(String(o.queueNumber || '').replace(/\D/g, ''), 10)
    return Number.isFinite(n) ? Math.max(max, n) : max
  }, 1)
}

const reportSyncError = (scope, error) => {
  console.error(`[supabase-sync:${scope}]`, error)
}

const persistLocal = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data))
}

const seedSupabaseItems = async (scope, items, fetchFn, upsertFn) => {
  if (!isSupabaseEnabled) return
  try {
    const remote = await fetchFn()
    if (remote.length > 0) return remote
    await Promise.all(items.map((item) => upsertFn(item)))
    return items
  } catch (error) {
    reportSyncError(scope, error)
    return null
  }
}

export function useMenu() {
  const [menu, setMenu] = useState(() => getInitialMenu())

  useEffect(() => {
    persistLocal(STORAGE_KEYS.MENU, menu)
  }, [menu])

  useEffect(() => {
    let active = true
    const hydrate = async () => {
      if (!isSupabaseEnabled) return
      try {
        const remote = await supabaseStore.fetchMenu()
        if (remote.length > 0) {
          if (active) setMenu(remote)
          persistLocal(STORAGE_KEYS.MENU, remote)
          return
        }
        const seeded = await seedSupabaseItems('menu-seed', menu, supabaseStore.fetchMenu, supabaseStore.upsertMenuItem)
        if (seeded && active) setMenu(seeded)
      } catch (error) {
        reportSyncError('menu-hydrate', error)
      }
    }
    hydrate()
    return () => {
      active = false
    }
  }, [])

  const addItem = useCallback((item) => {
    const id = String(Date.now())
    const nextItem = { ...item, id }
    setMenu((m) => [...m, nextItem])
    if (isSupabaseEnabled) supabaseStore.upsertMenuItem(nextItem).catch((error) => reportSyncError('menu-add', error))
    return id
  }, [])

  const updateItem = useCallback((id, updates) => {
    let updated
    setMenu((m) => m.map((i) => {
      if (i.id !== id) return i
      updated = { ...i, ...updates }
      return updated
    }))
    if (isSupabaseEnabled && updated) supabaseStore.upsertMenuItem(updated).catch((error) => reportSyncError('menu-update', error))
  }, [])

  const removeItem = useCallback((id) => {
    setMenu((m) => m.filter((i) => i.id !== id))
    if (isSupabaseEnabled) supabaseStore.removeMenuItem(id).catch((error) => reportSyncError('menu-remove', error))
  }, [])

  return { menu, setMenu, addItem, updateItem, removeItem }
}

export function useOrders() {
  const [orders, setOrders] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.ORDERS)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (parsed.length > 0) return parsed
      }
      persistLocal(STORAGE_KEYS.ORDERS, MOCK_ORDERS)
      localStorage.setItem(STORAGE_KEYS.QUEUE_COUNTER, String(getMaxMockQueueCounter()))
      return [...MOCK_ORDERS]
    } catch {
      return [...MOCK_ORDERS]
    }
  })

  useEffect(() => {
    persistLocal(STORAGE_KEYS.ORDERS, orders)
  }, [orders])

  useEffect(() => {
    let active = true
    const hydrate = async () => {
      if (!isSupabaseEnabled) return
      try {
        const remote = await supabaseStore.fetchOrders()
        if (remote.length > 0) {
          if (active) setOrders(remote)
          persistLocal(STORAGE_KEYS.ORDERS, remote)
          return
        }
        const seeded = await seedSupabaseItems('orders-seed', orders, supabaseStore.fetchOrders, supabaseStore.upsertOrderItem)
        if (seeded && active) setOrders(seeded)
      } catch (error) {
        reportSyncError('orders-hydrate', error)
      }
    }
    hydrate()
    return () => {
      active = false
    }
  }, [])

  const addOrder = useCallback((order) => {
    setOrders((o) => [order, ...o])
    if (isSupabaseEnabled) supabaseStore.upsertOrderItem(order).catch((error) => reportSyncError('orders-add', error))
  }, [])

  const updateOrderStatus = useCallback((orderId, status) => {
    let updated
    setOrders((o) => o.map((ord) => {
      if (ord.id !== orderId) return ord
      updated = { ...ord, status }
      return updated
    }))
    if (isSupabaseEnabled && updated) supabaseStore.upsertOrderItem(updated).catch((error) => reportSyncError('orders-status', error))
  }, [])

  const updateOrderPaymentStatus = useCallback((orderId, paymentStatus) => {
    let updated
    setOrders((o) => o.map((ord) => {
      if (ord.id !== orderId) return ord
      updated = { ...ord, paymentStatus }
      return updated
    }))
    if (isSupabaseEnabled && updated) supabaseStore.upsertOrderItem(updated).catch((error) => reportSyncError('orders-payment', error))
  }, [])

  return { orders, addOrder, updateOrderStatus, updateOrderPaymentStatus }
}

export function usePromotions() {
  const [promotions, setPromotions] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.PROMOTIONS)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (parsed.length > 0) return parsed
      }
      persistLocal(STORAGE_KEYS.PROMOTIONS, MOCK_PROMOTIONS)
      return [...MOCK_PROMOTIONS]
    } catch {
      return [...MOCK_PROMOTIONS]
    }
  })

  useEffect(() => {
    persistLocal(STORAGE_KEYS.PROMOTIONS, promotions)
  }, [promotions])

  useEffect(() => {
    let active = true
    const hydrate = async () => {
      if (!isSupabaseEnabled) return
      try {
        const remote = await supabaseStore.fetchPromotions()
        if (remote.length > 0) {
          if (active) setPromotions(remote)
          persistLocal(STORAGE_KEYS.PROMOTIONS, remote)
          return
        }
        const seeded = await seedSupabaseItems('promotions-seed', promotions, supabaseStore.fetchPromotions, supabaseStore.upsertPromotionItem)
        if (seeded && active) setPromotions(seeded)
      } catch (error) {
        reportSyncError('promotions-hydrate', error)
      }
    }
    hydrate()
    return () => {
      active = false
    }
  }, [])

  const addPromotion = useCallback((promo) => {
    const id = String(Date.now())
    const next = { ...promo, id, createdAt: new Date().toISOString() }
    setPromotions((p) => [next, ...p])
    if (isSupabaseEnabled) supabaseStore.upsertPromotionItem(next).catch((error) => reportSyncError('promotions-add', error))
  }, [])

  const togglePromotion = useCallback((id) => {
    let updated
    setPromotions((p) => p.map((x) => {
      if (x.id !== id) return x
      updated = { ...x, active: !x.active }
      return updated
    }))
    if (isSupabaseEnabled && updated) supabaseStore.upsertPromotionItem(updated).catch((error) => reportSyncError('promotions-toggle', error))
  }, [])

  const removePromotion = useCallback((id) => {
    setPromotions((p) => p.filter((x) => x.id !== id))
    if (isSupabaseEnabled) supabaseStore.removePromotionItem(id).catch((error) => reportSyncError('promotions-remove', error))
  }, [])

  return { promotions, addPromotion, togglePromotion, removePromotion }
}
