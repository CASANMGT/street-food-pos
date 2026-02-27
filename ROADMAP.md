# Roadmap

This roadmap tracks next improvements for Street Food POS.

## Architecture Plan

- Current state: frontend-only React app with localStorage persistence.
- Target state: modular client + backend API + realtime updates + relational storage.
- Reference: see `ARCHITECTURE.md` for full system and structure plan.

## Near Term (v1.3.x)

- Drag-and-drop for merchant order columns
- Sound/voice notification for newly ready orders
- Queue display full-screen mode with kiosk lock guidance
- Stronger i18n coverage across all merchant text and toasts
- Promo scheduling by date range (calendar start/end date, not only day type)
- Checkout voucher code support and promo stacking rules
- Sticky mobile bottom bar for faster buyer checkout access
- Refactor feature folders based on architecture modules (`buyer`, `merchant`, `display`, `finance`, `promotions`)
- Introduce shared domain models for menu/order/promo
- Improve local image compression pipeline before storage sync
- Add drag-select UI for multi-menu promo targeting at scale

## Mid Term (v1.4.x)

- Multi-merchant mode (separate menu/order spaces)
- Real backend persistence (replace localStorage)
- Role-based authentication (owner, cashier, cook)
- Print-ready receipt layout and thermal printer support
- API-first service layer and environment-based configuration
- Server-side pagination and filtering for finance transactions

## Longer Term (v1.5+)

- Public order tracking page by receipt/queue number
- Advanced analytics (peak hour, menu profit trends, promo impact)
- Offline-first synchronization for unstable network areas
- Android tablet packaging (PWA install and app shell)
- Realtime queue/order synchronization (WebSocket/SSE)
