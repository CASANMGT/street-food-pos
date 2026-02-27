const SEED_MENU = [
  { id: '1', name: 'Es Teh', category: 'drinks', price: 5000, cookMinutes: 2, image: 'https://picsum.photos/seed/esteh/400/300', description: 'Es teh segar dengan perasan jeruk nipis. Teh pilihan diseduh hangat lalu didinginkan dengan es batu. Nikmati sensasi segar yang menghilangkan dahaga.' },
  { id: '2', name: 'Es Jeruk', category: 'drinks', price: 6000, cookMinutes: 2, image: 'https://picsum.photos/seed/esjeruk/400/300', description: 'Es jeruk manis segar dari perasan jeruk asli. Vitamin C tinggi, rasa manis-asam yang menyegarkan. Sempurna untuk cuaca panas.' },
  { id: '3', name: 'Es Cendol', category: 'drinks', price: 8000, cookMinutes: 3, image: 'https://picsum.photos/seed/escendol/400/300', description: 'Es cendol dengan santan, gula merah, dan es serut. Cendol kenyal, santan creamy, dan gula aren yang legit. Minuman legendaris Indonesia.' },
  { id: '4', name: 'Kopi Susu', category: 'drinks', price: 12000, cookMinutes: 5, image: 'https://picsum.photos/seed/kopisusu/400/300', description: 'Kopi tubruk dengan susu kental manis. Rasa kopi robusta pahit manis berpadu sempurna. Perfect for coffee lovers.' },
  { id: '5', name: 'Teh Hangat', category: 'drinks', price: 4000, cookMinutes: 2, image: 'https://picsum.photos/seed/tehhangat/400/300', description: 'Teh hangat wangi, cocok untuk cuaca dingin. Teh pilihan diseduh dengan air mendidih. Hangatkan badan dan jiwa.' },
  { id: '6', name: 'Bakwan', category: 'snacks', price: 3000, cookMinutes: 5, image: 'https://picsum.photos/seed/bakwan/400/300', description: 'Gorengan sayuran renyah dengan cabai rawit. Wortel, tauge, dan kol dibalut adonan tepung. Disajikan dengan sambal kacang.' },
  { id: '7', name: 'Pisang Goreng', category: 'snacks', price: 5000, cookMinutes: 7, image: 'https://picsum.photos/seed/pisanggoreng/400/300', description: 'Pisang raja digoreng crispy dengan topping coklat. Luar renyah, dalam lembut. Bisa pilih topping keju atau meses.' },
  { id: '8', name: 'Cireng', category: 'snacks', price: 4000, cookMinutes: 4, image: 'https://picsum.photos/seed/cireng/400/300', description: 'Aci goreng Bandung, renyah di luar kenyal di dalam. Terbuat dari tepung kanji. Sajikan dengan bumbu rujak atau saus.' },
  { id: '9', name: 'Tahu Crispy', category: 'snacks', price: 6000, cookMinutes: 6, image: 'https://picsum.photos/seed/tahucrispy/400/300', description: 'Tahu isi goreng crispy dengan saus sambal. Tahu diisi sayuran dan daging, digoreng hingga golden brown.' },
  { id: '10', name: 'Tempe Mendoan', category: 'snacks', price: 5000, cookMinutes: 5, image: 'https://picsum.photos/seed/tempemendoan/400/300', description: 'Tempe tipis digoreng setengah matang, renyah. Tempe Banyumas asli dibalut tepung. Disajikan dengan sambal kecap.' },
  { id: '11', name: 'Nasi Goreng', category: 'food', price: 15000, cookMinutes: 10, image: 'https://picsum.photos/seed/nasigoreng/400/300', description: 'Nasi goreng spesial dengan telur dan ayam. Dibumbui dengan kecap manis, bawang putih, dan cabai. Telur mata sapi di atasnya.' },
  { id: '12', name: 'Mie Goreng', category: 'food', price: 12000, cookMinutes: 8, image: 'https://picsum.photos/seed/miegoreng/400/300', description: 'Mie goreng dengan sayuran dan telur. Mie kuning digoreng dengan sawi, wortel, dan telur. Rasa gurih dan nikmat.' },
  { id: '13', name: 'Soto Ayam', category: 'food', price: 18000, cookMinutes: 12, image: 'https://picsum.photos/seed/sotoayam/400/300', description: 'Kuah soto bening dengan suwiran ayam dan soun. Kuah bening dengan rempah-rempah. Disajikan dengan nasi dan kerupuk.' },
  { id: '14', name: 'Gado-gado', category: 'food', price: 14000, cookMinutes: 8, image: 'https://picsum.photos/seed/gadogado/400/300', description: 'Salad sayuran dengan bumbu kacang khas Jakarta. Sayuran rebus dengan telur, tahu, tempe. Bumbu kacang creamy dan lezat.' },
  { id: '15', name: 'Sate Ayam (5 tusuk)', category: 'food', price: 20000, cookMinutes: 15, image: 'https://picsum.photos/seed/sateayam/400/300', description: 'Sate ayam bakar dengan bumbu kacang. Daging ayam empuk dibakar arang. Disajikan dengan lontong dan bumbu kacang kental.' },
]

const daysAgoIso = (days, hour = 12, minute = 0) => {
  const d = new Date()
  d.setDate(d.getDate() - days)
  d.setHours(hour, minute, 0, 0)
  return d.toISOString()
}

/* Mock orders for queue management demo - loads when no orders exist */
export const MOCK_ORDERS = [
  { id: 'mock-1', receiptId: 'RCP-M001', queueNumber: 'A001', items: [{ id: '1', name: 'Es Teh', qty: 2, price: 5000 }], total: 10000, status: 'preparing', paymentStatus: 'paid', createdAt: new Date(Date.now() - 600000).toISOString(), estimatedMinutes: 4, isMock: true },
  { id: 'mock-2', receiptId: 'RCP-M002', queueNumber: 'A002', items: [{ id: '11', name: 'Nasi Goreng', qty: 1, price: 15000 }], total: 15000, status: 'pending', paymentStatus: 'paid', createdAt: new Date(Date.now() - 300000).toISOString(), estimatedMinutes: 10, isMock: true },
  { id: 'mock-3', receiptId: 'RCP-M003', queueNumber: 'A003', items: [{ id: '6', name: 'Bakwan', qty: 3, price: 3000 }, { id: '1', name: 'Es Teh', qty: 1, price: 5000 }], total: 14000, status: 'pending', paymentStatus: 'pending', createdAt: new Date(Date.now() - 120000).toISOString(), estimatedMinutes: 15, isMock: true },
  { id: 'mock-4', receiptId: 'RCP-M004', queueNumber: 'A004', items: [{ id: '12', name: 'Mie Goreng', qty: 1, price: 12000 }, { id: '2', name: 'Es Jeruk', qty: 1, price: 6000 }], total: 18000, status: 'completed', paymentStatus: 'paid', createdAt: daysAgoIso(0, 10, 20), estimatedMinutes: 10, isMock: true },
  { id: 'mock-5', receiptId: 'RCP-M005', queueNumber: 'A005', items: [{ id: '11', name: 'Nasi Goreng', qty: 2, price: 15000 }], total: 30000, status: 'completed', paymentStatus: 'paid', createdAt: daysAgoIso(1, 13, 10), estimatedMinutes: 18, isMock: true },
  { id: 'mock-6', receiptId: 'RCP-M006', queueNumber: 'A006', items: [{ id: '13', name: 'Soto Ayam', qty: 1, price: 18000 }, { id: '6', name: 'Bakwan', qty: 2, price: 3000 }], total: 24000, status: 'completed', paymentStatus: 'paid', createdAt: daysAgoIso(2, 12, 5), estimatedMinutes: 16, isMock: true },
  { id: 'mock-7', receiptId: 'RCP-M007', queueNumber: 'A007', items: [{ id: '14', name: 'Gado-gado', qty: 1, price: 14000 }, { id: '3', name: 'Es Cendol', qty: 1, price: 8000 }], total: 22000, status: 'completed', paymentStatus: 'paid', createdAt: daysAgoIso(3, 11, 45), estimatedMinutes: 14, isMock: true },
  { id: 'mock-8', receiptId: 'RCP-M008', queueNumber: 'A008', items: [{ id: '15', name: 'Sate Ayam (5 tusuk)', qty: 1, price: 20000 }, { id: '1', name: 'Es Teh', qty: 2, price: 5000 }], total: 30000, status: 'completed', paymentStatus: 'paid', createdAt: daysAgoIso(4, 19, 20), estimatedMinutes: 20, isMock: true },
  { id: 'mock-9', receiptId: 'RCP-M009', queueNumber: 'A009', items: [{ id: '7', name: 'Pisang Goreng', qty: 3, price: 5000 }, { id: '4', name: 'Kopi Susu', qty: 1, price: 12000 }], total: 27000, status: 'completed', paymentStatus: 'paid', createdAt: daysAgoIso(5, 15, 35), estimatedMinutes: 13, isMock: true },
  { id: 'mock-10', receiptId: 'RCP-M010', queueNumber: 'A010', items: [{ id: '10', name: 'Tempe Mendoan', qty: 4, price: 5000 }], total: 20000, status: 'completed', paymentStatus: 'paid', createdAt: daysAgoIso(6, 9, 55), estimatedMinutes: 11, isMock: true },
]

export const MOCK_PROMOTIONS = [
  {
    id: 'promo-1',
    title: 'Diskon Makan Siang',
    description: 'Diskon 15% untuk menu food setiap jam 11.00-14.00',
    type: 'percent',
    value: 15,
    appliesOn: 'weekday',
    active: true,
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&h=300&fit=crop',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'promo-2',
    title: 'Hemat Ngemil',
    description: 'Potongan Rp 3.000 untuk pembelian snack minimal 2 item',
    type: 'fixed',
    value: 3000,
    appliesOn: 'weekend',
    active: true,
    image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600&h=300&fit=crop',
    createdAt: new Date().toISOString(),
  },
]

export const CATEGORIES = [
  { id: 'food', label: 'Food' },
  { id: 'snacks', label: 'Snacks' },
  { id: 'drinks', label: 'Drinks' },
]

export const STORAGE_KEYS = {
  MENU: 'streetfood_menu',
  ORDERS: 'streetfood_orders',
  QUEUE_COUNTER: 'streetfood_queueCounter',
  PROMOTIONS: 'streetfood_promotions',
}

export function getInitialMenu() {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.MENU)
    if (stored) return JSON.parse(stored)
  } catch (_) {}
  return [...SEED_MENU]
}

export function getNextQueueNumber() {
  let counter = 1
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.QUEUE_COUNTER)
    if (stored) counter = parseInt(stored, 10) + 1
  } catch (_) {}
  localStorage.setItem(STORAGE_KEYS.QUEUE_COUNTER, String(counter))
  return 'A' + String(counter).padStart(3, '0')
}

export function getQueuePosition(queueNumber) {
  const num = parseInt(String(queueNumber).replace(/\D/g, '') || '0', 10)
  return isNaN(num) ? 0 : num
}

export function countPeopleInFront(orders, myQueueNumber) {
  const myPos = getQueuePosition(myQueueNumber)
  return orders.filter((o) => {
    if (o.status === 'completed') return false
    return getQueuePosition(o.queueNumber) < myPos
  }).length
}

export { SEED_MENU }
