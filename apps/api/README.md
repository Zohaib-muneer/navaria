# Navaria API

NestJS backend for Navaria, built with TypeScript, ESM, PostgreSQL, Prisma, and
pgvector. The API listens on port `4000` by default, uses `/api` for API routes,
and keeps `GET /` as a simple availability check.

## Project structure

```text
apps/api/
├── prisma/
│   ├── migrations/                  # PostgreSQL schema migrations
│   ├── schema.prisma                # Prisma data model
│   └── seed.ts                      # Demo catalog, users, and promotions
├── src/
│   ├── common/                      # Auth helpers, guards, decorators, validation
│   ├── generated/prisma/            # Generated Prisma client (do not edit)
│   ├── modules/
│   │   ├── account/                 # Profiles, addresses, wishlist, order history
│   │   ├── admin/                   # Admin orders, catalog, customers, content
│   │   ├── auth/                    # Registration, login, and session
│   │   ├── orders/                  # Checkout and inventory deduction
│   │   ├── products/                # Catalog and inventory adjustment
│   │   ├── sommelier/               # Fragrance recommendations and embeddings
│   │   └── workers/                 # Background jobs
│   ├── prisma/                      # Nest Prisma module and service
│   ├── app.controller.ts            # Root availability route
│   ├── app.module.ts                # Root module
│   ├── app.service.ts               # Root route service
│   └── main.ts                      # HTTP bootstrap, CORS, and `/api` prefix
├── test/
│   └── app.e2e-spec.ts              # End-to-end tests
├── docker-compose.yml               # Local PostgreSQL + pgvector
├── prisma.config.ts
├── package.json
├── tsconfig.json
├── vitest.config.ts
└── vitest.config.e2e.ts
```

`dist/`, `node_modules/`, and generated Prisma client files are build/install
outputs. Do not edit the generated client directly.

## Run locally

Install dependencies from this directory:

```bash
npm install
```

Set `DATABASE_URL` in `.env` to the PostgreSQL instance and start the local
PostgreSQL/pgvector service:

```bash
docker compose up -d postgres
```

Generate the Prisma client, apply migrations, and seed the demo data:

```bash
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
```

Start the API in watch mode:

```bash
npm run start:dev
```

The default availability route is `http://localhost:4000/`; API endpoints use
`http://localhost:4000/api`. Configure `PORT` and `FRONTEND_ORIGIN` to override
the defaults. The default frontend origin is `http://localhost:3000`.

## Routes

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/` | Availability check |
| `POST` | `/api/auth/register` | Register and create a session |
| `POST` | `/api/auth/login` | Sign in |
| `POST` | `/api/auth/logout` | Clear the session cookie |
| `GET` | `/api/auth/session` | Read the current session |
| `GET`, `PATCH` | `/api/account/profile` | Read or update the signed-in profile |
| `GET`, `POST`, `PATCH`, `DELETE` | `/api/account/addresses` | Manage addresses |
| `GET`, `POST` | `/api/account/wishlist` | Read or toggle wishlist items |
| `GET` | `/api/account/orders` | Read signed-in order history |
| `GET` | `/api/products` | List active products |
| `GET` | `/api/products/:slug` | Read a product |
| `POST` | `/api/products/:slug/ml-adjustment` | Admin inventory adjustment |
| `POST` | `/api/checkout` | Create an order |
| `POST` | `/api/sommelier` | Get fragrance recommendations |
| `GET` | `/api/storefront/config` | Public checkout settings and active promotions |
| `GET`, `PATCH`, `DELETE` | `/api/admin/orders` | List, update, and delete orders |
| `GET`, `POST`, `PATCH`, `DELETE` | `/api/admin/products` | List, create, update, and deactivate products |
| `GET`, `PATCH` | `/api/admin/customers` | List customers and update roles |
| `GET`, `POST`, `PATCH`, `DELETE` | `/api/admin/promotions` | List, create, update, and delete promotions |
| `GET`, `PATCH` | `/api/admin/storefront-settings` | Read and save brand, location, and payment settings |
| `GET`, `PATCH` | `/api/admin/content` | Read and update content blocks |
| `GET`, `POST` | `/api/admin/workers` | Inspect jobs or trigger a worker batch |

Account routes require a session. Admin and inventory routes require an admin
session. Session cookies are HTTP-only; CORS allows credentials for the
configured frontend origin. The Next.js storefront proxies browser requests to
this API using `NAVARIA_API_URL` (default `http://localhost:4000`) and keeps the
backend bearer token in an HTTP-only cookie.

## Configuration

- `DATABASE_URL` is required for Prisma-backed operations.
- `JWT_SECRET` is required in production. Development uses a local fallback.
- `PORT` defaults to `4000`.
- `FRONTEND_ORIGIN` defaults to `http://localhost:3000`.
- `OPENAI_API_KEY` is optional; the Sommelier uses deterministic local
  embeddings when it is not configured.
- `OBSERVE_APP_KEY` and `OBSERVE_APP_SECRET` configure NestJS Observe.

Keep `.env` private and provide production credentials through the deployment
environment.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run start` | Start the application |
| `npm run start:dev` | Start in watch mode |
| `npm run start:debug` | Start in watch mode with the debugger |
| `npm run build` | Compile the application |
| `npm run start:prod` | Run the compiled application |
| `npm run lint` | Run Oxlint on `src/` and `test/` |
| `npm test` | Run unit tests |
| `npm run test:e2e` | Run end-to-end tests |
| `npm run test:cov` | Run tests with coverage |
| `npm run format` | Format TypeScript files |
