import { useState } from 'react'
import { formatIDR } from '../utils/formatIDR'

const PLACEHOLDER_IMG = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"%3E%3Crect fill="%23374151" width="400" height="300"/%3E%3Ctext fill="%239ca3af" x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-size="14"%3ENo image%3C/text%3E%3C/svg%3E'

export function MenuCard({ item, onAdd }) {
  const [imgError, setImgError] = useState(false)
  const imgSrc = item.image && !imgError ? item.image : PLACEHOLDER_IMG

  return (
    <article className="menu-card" onClick={() => onAdd(item)}>
      <div className="menu-card-image-wrap">
        <img
          src={imgSrc}
          alt={item.name}
          className="menu-card-image"
          onError={() => setImgError(true)}
        />
      </div>
      <div className="menu-card-body">
        <h3 className="menu-card-name">{item.name}</h3>
        {item.description && (
          <p className="menu-card-description">{item.description}</p>
        )}
        <span className="menu-card-price">{formatIDR(item.price)}</span>
        <span className="menu-card-cook">{(item.cookMinutes ?? 5)} menit</span>
        <button type="button" className="menu-card-add" aria-label={`Add ${item.name}`} onClick={(e) => { e.stopPropagation(); onAdd(item) }}>
          +
        </button>
      </div>
    </article>
  )
}
