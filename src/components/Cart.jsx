import { formatIDR } from '../utils/formatIDR'

export function Cart({ items, onUpdateQty, onRemove, onCheckout, isCheckout, compact = false }) {
  const total = items.reduce((sum, { item, qty }) => sum + item.price * qty, 0)
  const totalQty = items.reduce((sum, { qty }) => sum + qty, 0)

  if (items.length === 0) {
    return (
      <div className={`mx-auto max-w-[1100px] rounded-2xl border border-white/10 bg-black/25 ${compact ? 'px-4 py-3' : 'px-4 py-4'}`}>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-slate-400">Keranjang kosong</p>
          <button
            type="button"
            disabled
            className="rounded-xl border-0 bg-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 opacity-60"
          >
            Checkout
          </button>
        </div>
      </div>
    )
  }

  if (compact) {
    return (
      <div className="cart-compact mx-auto max-w-[1100px] rounded-2xl border border-white/10 bg-[#101723] px-3 py-3 shadow-[0_-10px_25px_rgba(0,0,0,0.2)] sm:px-4">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">Cart • {totalQty} items</p>
            <p className="text-xs text-slate-400">Adjust quantity, then continue payment</p>
          </div>
          <strong className="shrink-0 text-base text-amber-300">{formatIDR(total)}</strong>
        </div>

        <div className="cart-compact-list mb-3 flex gap-2 overflow-x-auto pb-1">
          {items.map(({ item, qty }) => (
            <div key={item.id} className="cart-compact-item min-w-[230px] rounded-xl border border-white/10 bg-white/5 p-2.5">
              <div className="mb-2 min-w-0">
                <span className="block truncate text-sm font-medium">{item.name}</span>
                <span className="text-xs text-slate-400">{formatIDR(item.price)}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="h-8 w-8 cursor-pointer rounded-lg border border-white/10 bg-transparent text-lg text-slate-200 transition hover:border-amber-400 hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
                    onClick={() => onUpdateQty(item.id, qty - 1)}
                    disabled={qty <= 1}
                  >
                    −
                  </button>
                  <span className="min-w-6 text-center text-sm font-semibold">{qty}</span>
                  <button
                    type="button"
                    className="h-8 w-8 cursor-pointer rounded-lg border border-white/10 bg-transparent text-lg text-slate-200 transition hover:border-amber-400 hover:bg-amber-400"
                    onClick={() => onUpdateQty(item.id, qty + 1)}
                  >
                    +
                  </button>
                </div>
                {!isCheckout && (
                  <button
                    type="button"
                    className="rounded-lg border border-red-500/40 bg-red-500/15 px-2.5 py-1 text-xs font-semibold text-red-300 transition hover:bg-red-500 hover:text-white"
                    onClick={() => onRemove(item.id)}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {!isCheckout && (
        <button
            className="w-full rounded-xl border-0 bg-amber-400 px-5 py-3 text-sm font-semibold text-white transition hover:bg-amber-500"
            onClick={() => onCheckout(items, total)}
          >
            Proceed to Payment
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1100px]">
      <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
        {items.map(({ item, qty }) => (
          <div key={item.id} className="min-w-[220px] rounded-xl border border-white/10 bg-white/5 p-2.5">
            <div className="mb-2 min-w-0">
              <span className="block truncate text-sm font-medium">{item.name}</span>
              <span className="text-xs text-slate-400">{formatIDR(item.price)}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="h-8 w-8 cursor-pointer rounded-lg border border-white/10 bg-transparent text-lg text-slate-200 transition hover:border-amber-400 hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
                  onClick={() => onUpdateQty(item.id, qty - 1)}
                  disabled={qty <= 1}
                >
                  −
                </button>
                <span className="min-w-6 text-center text-sm font-semibold">{qty}</span>
                <button
                  type="button"
                  className="h-8 w-8 cursor-pointer rounded-lg border border-white/10 bg-transparent text-lg text-slate-200 transition hover:border-amber-400 hover:bg-amber-400"
                  onClick={() => onUpdateQty(item.id, qty + 1)}
                >
                  +
                </button>
              </div>
              {!isCheckout && (
                <button
                  type="button"
                  className="rounded-lg border border-red-500/40 bg-red-500/15 px-2.5 py-1 text-xs font-semibold text-red-300 transition hover:bg-red-500 hover:text-white"
                  onClick={() => onRemove(item.id)}
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-3 max-sm:flex-col max-sm:items-stretch">
        <div className="flex flex-col">
          <span className="text-xs text-slate-400">{totalQty} item</span>
          <strong className="text-lg font-semibold text-amber-400">{formatIDR(total)}</strong>
        </div>
        {!isCheckout && (
          <button
            className="rounded-xl border-0 bg-amber-400 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-500 max-sm:w-full"
            onClick={() => onCheckout(items, total)}
          >
            Proceed to Payment
          </button>
        )}
      </div>
    </div>
  )
}
