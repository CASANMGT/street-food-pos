# System Architecture and Structure Plan

This document describes the current architecture and the target system structure for the next implementation phases.

## 1) Current Architecture (v1.x)

- **Frontend-only app**: React + Vite + React Router
- **Persistence**: browser `localStorage`
- **Main roles/pages**:
  - `BuyerPage`
  - `MerchantPage`
  - `QueueDisplayPage`
  - `ChangelogPage`
- **State hooks**:
  - `useMenu()`
  - `useOrders()`
  - `usePromotions()`
- **Core data files**:
  - `src/data/menuData.js` (seed + mock data + queue helpers)
  - `src/data/changelogData.js` (single source for release entries and latest version badge)
  - `src/hooks/useLocalStorage.js` (storage-backed state)
- **UI layer**:
  - Shared layout: `src/components/AppLayout.jsx`
  - Feature components: menu cards, cart, QRIS, queue badge
- **Deployment config**:
  - `vercel.json` provides SPA route rewrite fallback for deep links

## 2) Target Architecture (v2 Plan)

### 2.1 Service Boundaries

- **Web Client (React)**:
  - Buyer UX
  - Merchant dashboard
  - Queue display panel
- **API Layer (Backend)**:
  - Auth, users, merchants
  - Orders and queue lifecycle
  - Promotions and rules
  - Financial reporting endpoints
- **Data Layer**:
  - Relational DB for transactions and entities
  - Cache for hot queue and dashboard reads
- **Realtime Layer**:
  - WebSocket/SSE for queue state and order updates

### 2.2 Domain Modules

- `auth`: login, role/permission checks
- `catalog`: menu, category, pricing, media
- `orders`: cart checkout, payment status, workflow states
- `queue`: numbering, progress, pickup completion
- `promotions`: schedule, day/time targeting, conflict rules
- `finance`: revenue metrics, transactions, exports, analytics
- `display`: customer-facing queue feed

## 3) Proposed Repository Structure

```txt
src/
  app/                 # app bootstrap, routes, providers
  components/          # shared UI components
  features/
    buyer/
    merchant/
    display/
    finance/
    promotions/
  hooks/               # reusable hooks
  services/            # API/storage adapters
  store/               # global state (future)
  utils/               # helpers (formatting, time, math)
  styles/              # theme tokens and global styles
```

## 4) Evolution Plan

### Phase A: Stabilize Frontend Modules

- Move page-specific logic into feature folders
- Add common types/models for `Order`, `Promotion`, `MenuItem`
- Keep localStorage adapter for backward compatibility
- Normalize promotion target schema for `all | single | multiple` menu references
- Normalize media handling strategy for `image_url | image_data` payloads
- Continue touch-safe UX hardening for mobile controls (prevent accidental destructive taps)

### Phase B: Introduce Backend

- Add API service adapters and environment config
- Replace localStorage writes with API calls
- Keep fallback mock mode for demo/offline

### Phase C: Realtime + Analytics

- Stream queue/order updates to buyer/merchant/display
- Add daily aggregation endpoints for 7d/30d charts
- Add server-side pagination/filter/sorting for transactions

## 5) Non-Functional Requirements

- Mobile-first layout behavior for buyer and queue display
- Accessible interactions (focus states, keyboard controls)
- Consistent bilingual copy (ID/EN) across roles
- Auditability for payment and order status transitions
