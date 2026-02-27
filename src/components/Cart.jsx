import { formatIDR } from '../utils/formatIDR'

export function Cart({ items, onUpdateQty, onRemove, onCheckout, isCheckout }) {
  const total = items.reduce((sum, { item, qty }) => sum + item.price * qty, 0)

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-[480px] py-4 text-center text-slate-400">
        <p>Keranjang kosong</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[480px]">
      <div className="mb-4 flex flex-col gap-3">
        {items.map(({ item, qty }) => (
          <div key={item.id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
            <div className="flex-1">
              <span className="block font-medium">{item.name}</span>
              <span className="text-sm text-slate-400">{formatIDR(item.price)}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="h-8 w-8 cursor-pointer rounded-lg border border-white/10 bg-transparent text-lg text-slate-200 transition hover:border-amber-400 hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
                onClick={() => onUpdateQty(item.id, qty - 1)}
                disabled={qty <= 1}
              >
                −
              </button>
              <span className="min-w-6 text-center">{qty}</span>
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
                className="h-7 w-7 cursor-pointer rounded-lg border-0 bg-red-500/20 text-xl leading-none text-red-400 transition hover:bg-red-500 hover:text-white"
                onClick={() => onRemove(item.id)}
              >
                ×
              </button>
            )}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-4 max-sm:flex-col max-sm:items-stretch">
        <div className="flex flex-col">
          <span>Total</span>
          <strong className="text-xl font-semibold text-amber-400">{formatIDR(total)}</strong>
        </div>
        {!isCheckout && (
          <button
            className="rounded-xl border-0 bg-amber-400 px-6 py-3 font-semibold text-white transition hover:bg-amber-500 max-sm:w-full"
            onClick={() => onCheckout(items, total)}
          >
            Checkout
          </button>
        )}
      </div>
    </div>
  )
}
