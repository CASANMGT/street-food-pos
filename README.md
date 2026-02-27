# Street Food POS

A modern street food Point of Sale with **Buyer**, **Merchant**, and **Queue Display** modes. Built with React + Vite, with QRIS simulation, queue management, promotions, and financial summary.

## Main Features

### Buyer

- Browse menu by priority category (Food, Snacks, Drinks)
- Search by name/description
- View item image, description, price (IDR), cook-time estimate
- Menu cards include in-card status chips: **Best Seller**, **Promo aktif**, and **Sales (30 hari)**
- Promotion banner carousel with image-first display
- **Checkout confirmation page** before pay:
  - subtotal
  - promo discount (minus)
  - final total to pay
  - item-level discount breakdown
- Pay with QRIS code
- My Booking tabs: **Waiting / Ready / Complete**
- Track queue position ("people ahead")

### Merchant

- Order board: Pending Payment, Paid, Preparing, Ready
- Move order state and confirm payment
- Menu management (add/edit/delete + image URL/upload + cook minutes)
- Promotion management:
  - time presets (**All Day / Morning / Lunch / Tea Time / Night / Custom**)
  - day filter (**Every day / Weekday / Weekend**)
  - target **all menu / single menu / multiple menu**
- Financial tab (7-day analytics, date-range filter, KPI, ranked best-selling, receipt detail, CSV export)
- Quick role switch back to Buyer

### Queue Display (Tablet/TV)

- Dedicated page: `/display`
- Large queue numbers for **Preparing** and **Ready**
- Auto-refresh from local storage every 2 seconds
- Useful for customer-facing screen near pickup area

### UX and Layout

- Top bar + persistent sidebar
- EN/ID language toggle
- Modern dark theme UI
- Mobile-friendly checkout/cart improvements
- In-app changelog popout/page at `/changelog` (synced with latest release notes)

## Setup

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Supabase (PostgreSQL) Setup

The app now supports Supabase as the primary database (PostgreSQL).

1. Copy `.env.example` to `.env`
2. Fill:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. In Supabase SQL Editor, run:
   - `supabase/schema.sql`

When Supabase env vars are present, the app syncs menu/orders/promotions with PostgreSQL.  
If env vars are missing, it safely falls back to localStorage mode.

## Routes

- `/buyer` — Buyer experience
- `/merchant` — Merchant dashboard
- `/display` — Customer queue display panel
- `/changelog` — Release notes

## Documentation

- `CHANGELOG.md` — release history
- `ROADMAP.md` — planned improvements
- `ARCHITECTURE.md` — system architecture and target structure plan
- `SKILLS.md` — team and product operation skills matrix
