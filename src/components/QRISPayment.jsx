import { QRCodeSVG } from 'qrcode.react'

export function QRISPayment({ amount, orderId, size = 160 }) {
  const paymentString = `IDR${amount}.STREETFOOD.${orderId || 'DEMO'}`
  return (
    <div className="qris-card">
      <div className="qris-inner">
        <QRCodeSVG value={paymentString} size={size} level="M" />
        <p className="qris-label">Scan QRIS untuk bayar</p>
        <p className="qris-amount">{amount.toLocaleString('id-ID')} IDR</p>
      </div>
    </div>
  )
}
