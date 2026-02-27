# Changelog

All notable changes to Street Food POS are documented here.

## [1.4.0] - 2026-02-27

### Added

- **Supabase/PostgreSQL support**
  - Added Supabase client integration for app data sync
  - Added `supabase/schema.sql` for PostgreSQL table + policy setup
  - Added `.env.example` for Supabase configuration

### Changed

- `useLocalStorage` hooks now sync with Supabase when env vars are configured
- App keeps localStorage fallback when Supabase is not configured

## [1.3.0] - 2026-02-26

### Added

- **Checkout confirmation screen** before payment
  - Shows subtotal, promo discount (minus), and final total payable
  - Shows per-item promo discount breakdown
  - Keeps QRIS payment flow after confirmation
- **My Booking status tabs** on Buyer page
  - Waiting
  - Ready
  - Complete
- **Promo day targeting**
  - Every day
  - Weekday only
  - Weekend only

### Changed

- Buyer category priority order now: **Food -> Snacks -> Drinks**
- Improved mobile UX for cart/checkout/confirmation screens
- Improved EN/ID coverage for checkout and booking labels

## [1.2.0] - 2026-02-26

### Added

- **Customer Queue Display page** (`/display`)
  - New tablet/TV friendly panel to show queue numbers by status
  - Two customer-focused columns: **Preparing** and **Ready for Pickup**
  - Automatic refresh every 2 seconds from localStorage
- **Merchant navigation shortcut to Display**
  - Merchant sidebar now includes quick link to open Queue Display

### Changed

- Improved bilingual UX consistency with display-level EN/ID toggle
- Updated documentation:
  - `README.md`
  - new `ROADMAP.md`
  - new `SKILLS.md`

## [1.1.0] - 2025-02-26

### Added

- **Queue management**
  - Mock queue data for demo (3 sample orders on first load)
  - "X orang di depan Anda" (people in front of you) on checkout success
  - Queue summary in Merchant Order Status ("Antrian: X pesanan")
- **Menu items**
  - Food images with fallback for broken URLs
  - Detailed descriptions for all menu items
  - Merchant can add image URL and description when creating/editing items
- **Layout**
  - Top bar with logo and page title
  - Persistent sidebar for Buyer (categories) and Merchant (Order Status / Menu Management)
  - Responsive layout for smaller screens
- **Changelog**
  - In-app changelog page accessible from home

### Changed

- Menu cards now display image, name, description, price, and cook time
- Category and tab navigation moved from horizontal tabs to sidebar
- Enhanced menu descriptions (longer, more detailed)

---

## [1.0.0] - 2025-02-26

### Added

- **Buyer flow**
  - Browse menu by category (Drinks, Snacks, Food)
  - Add to cart, adjust quantities
  - Checkout with QRIS payment QR code
  - Order confirmation with queue number (A001, A002, …) and ETA
- **Merchant flow**
  - Order Status: view orders, update status (Pending → Preparing → Ready → Completed)
  - Menu Management: add, edit, remove items with cook time and category filter
  - QRIS QR code per order
- **Features**
  - Prices in Indonesian Rupiah (IDR)
  - Cook time estimate per menu item and order
  - localStorage persistence
- **UI**
  - Modern 2025 style with glassmorphism and dark theme
  - Plus Jakarta Sans typography
