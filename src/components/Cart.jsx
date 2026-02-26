import { formatIDR } from '../utils/formatIDR'

export function Cart({ items, onUpdateQty, onRemove, onCheckout, isCheckout }) {
  const total = items.reduce((sum, { item, qty }) => sum + item.price * qty, 0)

  if (items.length === 0) {
    return (
      <div className="cart cart-empty">
        <p>Keranjang kosong</p>
      </div>
    )
  }

  return (
    <div className="cart">
      <div className="cart-items">
        {items.map(({ item, qty }) => (
          <div key={item.id} className="cart-row">
            <div className="cart-row-info">
              <span className="cart-row-name">{item.name}</span>
              <span className="cart-row-price">{formatIDR(item.price)}</span>
            </div>
            <div className="cart-row-actions">
              <button
                type="button"
                onClick={() => onUpdateQty(item.id, qty - 1)}
                disabled={qty <= 1}
              >
                −
              </button>
              <span>{qty}</span>
              <button
                type="button"
                onClick={() => onUpdateQty(item.id, qty + 1)}
              >
                +
              </button>
            </div>
            {!isCheckout && (
              <button
                type="button"
                className="cart-row-remove"
                onClick={() => onRemove(item.id)}
              >
                ×
              </button>
            )}
          </div>
        ))}
      </div>
      <div className="cart-footer">
        <div className="cart-total">
          <span>Total</span>
          <strong>{formatIDR(total)}</strong>
        </div>
        {!isCheckout && (
          <button className="btn-checkout" onClick={() => onCheckout(items, total)}>
            Checkout
          </button>
        )}
      </div>
    </div>
  )
}
