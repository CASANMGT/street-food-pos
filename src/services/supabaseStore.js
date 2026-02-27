import { supabase, isSupabaseEnabled } from './supabaseClient'

const TABLES = {
  menu: 'menu_items',
  orders: 'orders',
  promotions: 'promotions',
}

function withId(payload, id) {
  return { ...payload, id }
}

async function fetchCollection(table, orderBy = 'updated_at') {
  if (!isSupabaseEnabled) return []
  const { data, error } = await supabase
    .from(table)
    .select('id,payload,created_at,updated_at')
    .order(orderBy, { ascending: false })
  if (error) throw error
  return (data || []).map((row) => withId(row.payload || {}, row.id))
}

async function upsertCollectionItem(table, item) {
  if (!isSupabaseEnabled) return
  const now = new Date().toISOString()
  const payload = { ...item }
  delete payload.id
  const row = {
    id: item.id,
    payload,
    updated_at: now,
  }
  if (!item.createdAt) row.created_at = now
  const { error } = await supabase.from(table).upsert(row)
  if (error) throw error
}

async function deleteCollectionItem(table, id) {
  if (!isSupabaseEnabled) return
  const { error } = await supabase.from(table).delete().eq('id', id)
  if (error) throw error
}

export const supabaseStore = {
  TABLES,
  fetchMenu: () => fetchCollection(TABLES.menu, 'updated_at'),
  fetchOrders: () => fetchCollection(TABLES.orders, 'created_at'),
  fetchPromotions: () => fetchCollection(TABLES.promotions, 'created_at'),
  upsertMenuItem: (item) => upsertCollectionItem(TABLES.menu, item),
  upsertOrderItem: (item) => upsertCollectionItem(TABLES.orders, item),
  upsertPromotionItem: (item) => upsertCollectionItem(TABLES.promotions, item),
  removeMenuItem: (id) => deleteCollectionItem(TABLES.menu, id),
  removePromotionItem: (id) => deleteCollectionItem(TABLES.promotions, id),
}
