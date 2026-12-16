# Navaria Fragrances Storefront

Navaria is a luxury perfume-oil and fragrance storefront built with Next.js 16,
React 19, Tailwind CSS 4, Zustand, Zod, Framer Motion, Lucide, and the Vercel AI SDK.

## Technology

- Next.js 16 App Router
- React 19
- Tailwind CSS 4
- CSS Modules
- Zustand for cart and authentication state
- Zod for request and product validation
- Lucide icons
- Framer Motion
- Vercel AI SDK
- OpenNext for Cloudflare deployment

## Getting Started

Install dependencies:

```bash
npm install
```

Create a local authentication secret:

```powershell
node -e "require('fs').writeFileSync('.env.local', 'AUTH_SECRET=' + require('crypto').randomBytes(32).toString('base64url'))"
```

Point the storefront's server-side API proxy at the NestJS service:

```text
NAVARIA_API_URL=http://localhost:4000
```

The storefront defaults to this URL when `NAVARIA_API_URL` is unset. Browser
requests use same-origin `/api/...` routes; the backend JWT remains in an
HTTP-only cookie and is forwarded by the server.

Optionally add an OpenAI key for live AI Sommelier responses:

```text
OPENAI_API_KEY=your_key
```

Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Demo Accounts

Seed these accounts from `apps/api` after configuring PostgreSQL and applying
the API migrations.

### Customer

- Email: `zainab@example.com`
- Password: `Navaria123!`

### Administrator

- Email: `admin@navaria.com`
- Password: `Admin123!`

Account, catalog, order, promotion, and admin changes are stored by the API in
PostgreSQL. The admin workspace uses the API for product CRUD, order history
and status, customer roles, promotions, storefront settings, locations, and
payment methods. Run the API migrations before using these features.

## Available Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run preview
npm run deploy
```

Run Cloudflare scripts from `apps/storefront`.

```bash
npx wrangler secret put AUTH_SECRET
npm run deploy
```

Do not store `AUTH_SECRET` in `wrangler.jsonc`.

## Current Storefront Features

- Responsive luxury homepage
- Animated Navaria bottle and navbar
- Fragrance, pure-attar, sale, and deal catalogs
- Scent-family, pricing, category, text, and sort filtering
- Product detail pages with:
  - Scent pyramid
  - Longevity and sillage ratings
  - Multiple bottle or volume variants
  - Alcohol-free status
  - Layering and craft information
  - Related and pairing products
- Out-of-stock product and variant hiding
- Persistent shopping cart
- Promo codes and calculated shipping
- Bank-transfer and cash-on-delivery checkout
- Streaming or offline Scent Sommelier
- Customer registration and login
- Password visibility control
- Responsive desktop and mobile account menus
- Customer profiles, scent preferences, addresses, wishlist, and orders
- Pakistani Rupee (`Rs`) price display

## Current Admin Features

The role-protected `/admin` workspace includes:

- Revenue and order overview
- Recent and historical order tables
- Date-range order filtering
- Full order-detail drawer
- Customer, shipping, payment, item, discount, and total details
- Order status updates and order deletion
- CSV order export
- Product create, edit, and delete operations
- Every product specification:
  - Identity and slug
  - Name and subtitle
  - Category and pricing tier
  - Deal tag
  - Scent family and concentration
  - Oil base and alcohol-free status
  - Description and craft story
  - Layering tip and paired product
  - Rating and review count
  - Longevity and sillage
  - Seasonality and occasions
  - Top, heart, and base notes
  - Image, alt text, and credit
  - Featured and bestseller flags
  - Multiple automatically identified variants
  - Variant label, volume, prices, and stock status
- Customer role and VIP/admin management
- Promotion enable/disable and discount controls
- Store announcement and brand-concierge content
- Boutique location create/delete operations
- Payment-method enable/disable and fee controls

Product and variant IDs are generated server-side. Admins cannot edit them.

## API Integration

The Next.js app acts as a same-origin backend-for-frontend proxy to the NestJS
API. Start PostgreSQL, apply the migrations, and seed the API before starting
both apps. The storefront health check is available at
`http://localhost:3000/api/backend/health`.

## Project Structure

```text
storefront/
├── public/
│   ├── fonts/
│   │   ├── cormorant-garamond-latin.woff2
│   │   ├── Cormorant-Garamond-OFL.txt
│   │   ├── plus-jakarta-sans-latin.woff2
│   │   └── Plus-Jakarta-Sans-OFL.txt
│   └── images/
│       └── products/
│           ├── ambre-velours.jpg
│           ├── black-amber-cardamom.jpg
│           ├── bois-de-navaria-extrait.jpg
│           ├── discovery-coffret.jpg
│           ├── jardin-verbena-fig.jpg
│           ├── neroli-white-tea-oil.jpg
│           ├── royal-layering-duo.jpg
│           ├── sultan-oud-moss.jpg
│           ├── sunlit-citrus-ritual.jpg
│           └── taif-damask-rose.jpg
├── src/
│   ├── app/
│   │   ├── account/
│   │   │   ├── addresses/page.tsx
│   │   │   ├── orders/
│   │   │   │   ├── page.tsx
│   │   │   │   └── wishlist/page.tsx
│   │   │   ├── layout.tsx
│   │   │   ├── layout.module.css
│   │   │   ├── page.tsx
│   │   │   └── page.module.css
│   │   ├── admin/
│   │   │   ├── layout.tsx
│   │   │   ├── layout.module.css
│   │   │   ├── page.tsx
│   │   │   └── page.module.css
│   │   ├── api/
│   │   │   ├── account/
│   │   │   │   ├── addresses/route.ts
│   │   │   │   ├── orders/route.ts
│   │   │   │   ├── profile/route.ts
│   │   │   │   └── wishlist/route.ts
│   │   │   ├── admin/
│   │   │   │   ├── content/route.ts
│   │   │   │   ├── customers/route.ts
│   │   │   │   ├── orders/route.ts
│   │   │   │   ├── overview/route.ts
│   │   │   │   ├── products/route.ts
│   │   │   │   └── promotions/route.ts
│   │   │   ├── auth/
│   │   │   │   ├── login/route.ts
│   │   │   │   ├── logout/route.ts
│   │   │   │   ├── register/route.ts
│   │   │   │   └── session/route.ts
│   │   │   ├── checkout/route.ts
│   │   │   └── sommelier/route.ts
│   │   ├── auth/
│   │   │   ├── layout.tsx
│   │   │   ├── layout.module.css
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── checkout/
│   │   │   └── page.tsx
│   │   ├── products/
│   │   │   └── [slug]/
│   │   │       ├── page.tsx
│   │   │       └── page.module.css
│   │   ├── shop/
│   │   │   ├── page.tsx
│   │   │   └── page.module.css
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── layout.module.css
│   │   ├── page.tsx
│   │   └── page.module.css
│   ├── components/
│   │   ├── account/
│   │   │   ├── AccountSidebar.tsx
│   │   │   ├── AccountSidebar.module.css
│   │   │   ├── AddressBook.tsx
│   │   │   ├── AddressBook.module.css
│   │   │   ├── OrderHistoryList.tsx
│   │   │   ├── OrderHistoryList.module.css
│   │   │   ├── ScentProfileForm.tsx
│   │   │   ├── ScentProfileForm.module.css
│   │   │   ├── WishlistGrid.tsx
│   │   │   └── WishlistGrid.module.css
│   │   ├── ai/
│   │   │   ├── ScentSommelierDrawer.tsx
│   │   │   └── ScentSommelierDrawer.module.css
│   │   ├── auth/
│   │   │   ├── AuthForm.module.css
│   │   │   ├── LoginForm.tsx
│   │   │   └── RegisterForm.tsx
│   │   ├── checkout/
│   │   │   ├── CheckoutView.tsx
│   │   │   ├── CheckoutView.module.css
│   │   │   ├── OrderSummary.tsx
│   │   │   ├── OrderSummary.module.css
│   │   │   ├── PaymentMethodSelector.tsx
│   │   │   ├── PaymentMethodSelector.module.css
│   │   │   ├── page.tsx
│   │   │   ├── page.module.css
│   │   │   └── route.ts
│   │   ├── home/
│   │   │   ├── CraftStory.tsx
│   │   │   ├── CraftStory.module.css
│   │   │   ├── DiscoveryBanner.tsx
│   │   │   ├── DiscoveryBanner.module.css
│   │   │   ├── HeroBanner.tsx
│   │   │   ├── HeroBanner.module.css
│   │   │   ├── ProductRail.tsx
│   │   │   └── ProductRail.module.css
│   │   ├── layout/
│   │   │   ├── CartDrawer.tsx
│   │   │   ├── CartDrawer.module.css
│   │   │   ├── CurrentYear.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── Footer.module.css
│   │   │   ├── NavariaLogo.tsx
│   │   │   ├── NavariaLogo.module.css
│   │   │   ├── Navbar.tsx
│   │   │   ├── Navbar.module.css
│   │   │   ├── UserMenu.tsx
│   │   │   └── UserMenu.module.css
│   │   └── product/
│   │       ├── LongevityMeter.tsx
│   │       ├── LongevityMeter.module.css
│   │       ├── PerfumeCard.tsx
│   │       ├── PerfumeCard.module.css
│   │       ├── ProductDetails.tsx
│   │       ├── ProductDetails.module.css
│   │       ├── ProductImage.tsx
│   │       ├── ProductImage.module.css
│   │       ├── ScentPyramid.tsx
│   │       ├── ScentPyramid.module.css
│   │       ├── ShopCatalog.tsx
│   │       └── ShopCatalog.module.css
│   ├── data/
│   │   ├── payment-methods.ts
│   │   └── products.ts
│   ├── lib/
│   │   ├── admin-auth.ts
│   │   ├── admin-store.ts
│   │   ├── auth.ts
│   │   ├── payment-schemas.ts
│   │   ├── schemas.ts
│   │   ├── useHydrated.ts
│   │   ├── user-repository.ts
│   │   └── user-schemas.ts
│   ├── store/
│   │   ├── useAuthStore.ts
│   │   ├── useCartStore.ts
│   │   └── usePaymentStore.ts
│   └── middleware.ts
├── .gitignore
├── AGENTS.md
├── eslint.config.mjs
├── next-env.d.ts
├── next.config.ts
├── open-next.config.ts
├── package-lock.json
├── package.json
├── README.md
├── tsconfig.json
└── wrangler.jsonc
```

Generated output and dependencies such as `node_modules`, `.next`, `.open-next`,
`.wrangler`, and `out` are excluded.

## Styling and Branding

The project uses:

- Brand green: `#1B4332`
- Moss green: `#2D5A27`
- Burnished gold: `#C5A059`
- Soft alabaster: `#FAF8F5`
- Warm sand: `#F0ECE1`
- Charcoal green: `#1C2420`
- Cormorant Garamond for display typography
- Plus Jakarta Sans for interface typography

Component and route styling is colocated using CSS Modules.
Shared design tokens are defined in `src/app/globals.css`.

## Admin Access

Navigate to `/admin` as:

- Email: `admin@navaria.com`
- Password: `Admin123!`

Admin routes and API endpoints verify the signed-in session role. Non-admin
sessions are redirected from `/admin` to `/account`.
