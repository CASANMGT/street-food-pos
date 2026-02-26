import { useState, useEffect, useCallback } from 'react'
import { STORAGE_KEYS, getInitialMenu, MOCK_ORDERS, MOCK_PROMOTIONS } from '../data/menuData'

const getMaxMockQueueCounter = () => {
  return MOCK_ORDERS.reduce((max, o) => {
    const n = parseInt(String(o.queueNumber || '').replace(/\D/g, ''), 10)
    return Number.isFinite(n) ? Math.max(max, n) : max
  }, 1)
}

export function useMenu() {
  const [menu, setMenu] = useState(() => getInitialMenu())

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(menu))
  }, [menu])

  const addItem = useCallback((item) => {
    const id = String(Date.now())
    setMenu((m) => [...m, { ...item, id }])
    return id
  }, [])

  const updateItem = useCallback((id, updates) => {
    setMenu((m) =>
      m.map((i) => (i.id === id ? { ...i, ...updates } : i))
    )
  }, [])

  const removeItem = useCallback((id) => {
    setMenu((m) => m.filter((i) => i.id !== id))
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
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(MOCK_ORDERS))
      localStorage.setItem(STORAGE_KEYS.QUEUE_COUNTER, String(getMaxMockQueueCounter()))
      return [...MOCK_ORDERS]
    } catch {
      return [...MOCK_ORDERS]
    }
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders))
  }, [orders])

  const addOrder = useCallback((order) => {
    setOrders((o) => [order, ...o])
  }, [])

  const updateOrderStatus = useCallback((orderId, status) => {
    setOrders((o) =>
      o.map((ord) => (ord.id === orderId ? { ...ord, status } : ord))
    )
  }, [])

  const updateOrderPaymentStatus = useCallback((orderId, paymentStatus) => {
    setOrders((o) =>
      o.map((ord) => (ord.id === orderId ? { ...ord, paymentStatus } : ord))
    )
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
      localStorage.setItem(STORAGE_KEYS.PROMOTIONS, JSON.stringify(MOCK_PROMOTIONS))
      return [...MOCK_PROMOTIONS]
    } catch {
      return [...MOCK_PROMOTIONS]
    }
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PROMOTIONS, JSON.stringify(promotions))
  }, [promotions])

  const addPromotion = useCallback((promo) => {
    const id = String(Date.now())
    setPromotions((p) => [{ ...promo, id, createdAt: new Date().toISOString() }, ...p])
  }, [])

  const togglePromotion = useCallback((id) => {
    setPromotions((p) => p.map((x) => (x.id === id ? { ...x, active: !x.active } : x)))
  }, [])

  const removePromotion = useCallback((id) => {
    setPromotions((p) => p.filter((x) => x.id !== id))
  }, [])

  return { promotions, addPromotion, togglePromotion, removePromotion }
}
