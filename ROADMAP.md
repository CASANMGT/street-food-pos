# Roadmap

This roadmap tracks next improvements for Street Food POS.

## Recently Delivered (v1.5.2)

- Vercel SPA rewrite support for deep-link routes (`/display`, `/merchant`, `/changelog`)
- Non-blocking buyer bottom cart bar and safer quantity/remove controls
- Checkout confirmation quantity editing with live totals
- Distinct booking card states (Waiting/Preparing/Ready/Complete) with stronger visual cues
- Distinct merchant kitchen action buttons for faster status operation
- Shared changelog data source for release/version consistency across app pages

## Architecture Plan

- Current state: frontend-only React app with localStorage persistence.
- Target state: modular client + backend API + realtime updates + relational storage.
- Reference: see `ARCHITECTURE.md` for full system and structure plan.

## Near Term (v1.6.x)

- Drag-and-drop for merchant order columns
- Sound/voice notification for newly ready orders
- Queue display full-screen mode with kiosk lock guidance
- Stronger i18n coverage across all merchant text and toasts
- Promo scheduling by date range (calendar start/end date, not only day type)
- Checkout voucher code support and promo stacking rules
- Collapsible bottom cart bar mode for very small screens
- Optional "undo remove" snackbar for cart safety
- Refactor feature folders based on architecture modules (`buyer`, `merchant`, `display`, `finance`, `promotions`)
- Introduce shared domain models for menu/order/promo
- Improve local image compression pipeline before storage sync
- Add drag-select UI for multi-menu promo targeting at scale

## Mid Term (v1.7.x)

- Multi-merchant mode (separate menu/order spaces)
- Real backend persistence (replace localStorage)
- Role-based authentication (owner, cashier, cook)
- Print-ready receipt layout and thermal printer support
- API-first service layer and environment-based configuration
- Server-side pagination and filtering for finance transactions

## Longer Term (v2+)

- Public order tracking page by receipt/queue number
- Advanced analytics (peak hour, menu profit trends, promo impact)
- Offline-first synchronization for unstable network areas
- Android tablet packaging (PWA install and app shell)
- Realtime queue/order synchronization (WebSocket/SSE)
