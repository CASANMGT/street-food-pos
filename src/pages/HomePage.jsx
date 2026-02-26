import { Link } from 'react-router-dom'

export function HomePage({ locale = 'id' }) {
  const t = {
    id: { subtitle: 'Sistem kasir makanan kaki lima', buy: 'Beli', merchant: 'Merchant' },
    en: { subtitle: 'Street food point-of-sale system', buy: 'Buyer', merchant: 'Merchant' },
  }[locale]

  return (
    <div className="home">
      <div className="home-hero">
        <h1 className="home-title">Street Food POS</h1>
        <p className="home-subtitle">{t.subtitle}</p>
        <div className="home-actions">
          <Link to="/buyer" className="home-btn home-btn-buyer">
            {t.buy}
          </Link>
          <Link to="/merchant" className="home-btn home-btn-merchant">
            {t.merchant}
          </Link>
        </div>
        <Link to="/changelog" className="home-changelog-link">Changelog</Link>
      </div>
    </div>
  )
}
