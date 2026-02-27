import { Link } from 'react-router-dom'

const CHANGELOG = [
  {
    version: '1.5.1',
    date: '2026-02-27',
    added: [
      'Tailwind CSS setup for Vite app',
      'Promotion target mode supports all / single / multiple menu',
      'Promo time presets: All Day, Morning, Lunch, Tea Time, Night, Set Your Own',
      'Local image upload for menu and promo banners',
    ],
    changed: [
      'Buyer and Merchant core UI migrated to Tailwind utilities',
      'Buyer menu cards improved for mobile readability and visual hierarchy',
      'Menu card CTA now uses locale label (Tambah/Add) with template-matching style',
      'Finance analytics uses newest-to-oldest ordering and date-range filtering',
      'Legacy unused CSS blocks cleaned up after migration',
    ],
  },
  {
    version: '1.5.0',
    date: '2026-02-27',
    added: [
      'Promotion target mode: all menu / single menu / multiple menu',
      'Promo time presets: All Day, Morning, Lunch, Tea Time, Night, Set Your Own',
      'Local image upload for menu photos and promo banners',
      'Buyer promo image carousel',
      'Top-3 best seller badge on buyer menu cards',
      'Date-range picker for finance filtering',
    ],
    changed: [
      '7-day analytics bars now render newest-to-oldest from left to right',
      'Finance bar click filters transaction list by selected day',
      'Sales + promo + best seller info now shown inside menu cards',
    ],
  },
  {
    version: '1.4.0',
    date: '2026-02-27',
    added: [
      'Supabase/PostgreSQL integration',
      'Supabase SQL schema and policies',
      '.env.example for configuration',
    ],
    changed: [
      'Storage hooks sync with Supabase when configured, fallback to localStorage otherwise',
    ],
  },
  {
    version: '1.3.0',
    date: '2026-02-26',
    added: [
      'Checkout confirmation screen with subtotal/discount/final total',
      'Booking tabs: Waiting / Ready / Complete',
      'Promo day targeting: Every day / Weekday / Weekend',
    ],
    changed: [
      'Buyer category priority: Food -> Snacks -> Drinks',
      'Improved mobile checkout and booking UX',
    ],
  },
  {
    version: '1.1.0',
    date: '2025-02-26',
    added: [
      'Mock queue data for demo',
      '"X orang di depan Anda" on checkout success',
      'Queue summary in Merchant Order Status',
      'Food images with fallback',
      'Detailed descriptions for menu items',
      'Merchant can add image URL and description',
      'Top bar + persistent sidebar layout',
      'In-app changelog page',
    ],
    changed: [
      'Menu cards show image, description, price, cook time',
      'Category/tab nav moved to sidebar',
      'Enhanced menu descriptions',
    ],
  },
  {
    version: '1.0.0',
    date: '2025-02-26',
    added: [
      'Buyer: browse menu, cart, checkout with QRIS',
      'Merchant: Order Status, Menu Management',
      'Queue numbers and cook time estimates',
      'Prices in IDR, localStorage persistence',
      'Modern 2025 UI',
    ],
  },
]

export function ChangelogPage() {
  return (
    <div className="changelog-page">
      <header className="changelog-header">
        <Link to="/" className="changelog-back">← Home</Link>
        <h1>Changelog</h1>
      </header>
      <div className="changelog-list">
        {CHANGELOG.map((release) => (
          <section key={release.version} className="changelog-release">
            <div className="changelog-version">
              <span>v{release.version}</span>
              <span className="changelog-date">{release.date}</span>
            </div>
            {release.added?.length > 0 && (
              <div className="changelog-section">
                <h3>Added</h3>
                <ul>
                  {release.added.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
            {release.changed?.length > 0 && (
              <div className="changelog-section">
                <h3>Changed</h3>
                <ul>
                  {release.changed.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  )
}
