import { Link } from 'react-router-dom'

const CHANGELOG = [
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
