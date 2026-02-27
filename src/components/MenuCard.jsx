import { useState } from 'react'
import { formatIDR } from '../utils/formatIDR'

const PLACEHOLDER_IMG = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"%3E%3Crect fill="%23374151" width="400" height="300"/%3E%3Ctext fill="%239ca3af" x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-size="14"%3ENo image%3C/text%3E%3C/svg%3E'

export function MenuCard({ item, onAdd }) {
  const [imgError, setImgError] = useState(false)
  const imgSrc = item.image && !imgError ? item.image : PLACEHOLDER_IMG
  const badges = [
    item.topSellerRank ? `🏆 ${item.bestSellerLabel || 'Best Seller'} #${item.topSellerRank}` : null,
    item.promoLabel ? `${item.activePromoLabel || 'Promo aktif'}: ${item.promoLabel}` : null,
    item.salesLabel ? `${item.sold30 || 0} ${item.salesLabel}` : null,
  ].filter(Boolean)

  return (
    <article
      className="flex w-full flex-col overflow-hidden rounded-2xl border border-white/20 bg-white/5 shadow-[0_10px_30px_rgba(0,0,0,0.35)] transition hover:-translate-y-0.5 hover:border-amber-300/60"
    >
      <div className="h-[180px] overflow-hidden bg-[#334155] sm:h-[200px]">
        <img
          src={imgSrc}
          alt={item.name}
          className="h-full w-full object-cover"
          onError={() => setImgError(true)}
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="text-sm font-semibold sm:text-[0.95rem]">{item.name}</h3>
        {item.description && (
          <p className="line-clamp-2 text-[11px] leading-4 text-slate-400 sm:line-clamp-3 sm:text-xs sm:leading-5">{item.description}</p>
        )}
        <span className="text-base font-semibold text-amber-400">{formatIDR(item.price)}</span>
        <span className="text-sm text-slate-300">{(item.cookMinutes ?? 5)} menit</span>
        {badges.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1.5">
            {badges.map((badge) => (
              <span
                key={badge}
                className="rounded-full border border-amber-300/40 bg-amber-300/15 px-2.5 py-1 text-[10px] leading-none text-amber-100 sm:text-[0.65rem]"
              >
                {badge}
              </span>
            ))}
          </div>
        )}
        <button
          type="button"
          className="mt-2 ml-auto rounded-xl border-0 bg-amber-400 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-500"
          aria-label={`Add ${item.name}`}
          onClick={(e) => { e.stopPropagation(); onAdd(item) }}
        >
          {item.addLabel || 'Add'}
        </button>
      </div>
    </article>
  )
}
