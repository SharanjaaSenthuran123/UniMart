# UniMart

Secure e-commerce prototype for a Software Engineering project.

## Requirements
Node.js 22.12 or newer.

## Setup
```bash
cd backend
npm install
cp .env.example .env    # Windows: copy .env.example .env
# fill in SESSION_SECRET and the three SEED_*_PASSWORD values in .env
npm run cert
npm run db:init
npm run db:seed
npm run dev
```

In a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open https://localhost:5173 and accept the self-signed certificate warning (development only).

## Demo accounts (development only)
| Email | Role | Password |
|---|---|---|
| admin@unimart.test | admin | `SEED_ADMIN_PASSWORD` |
| alice@unimart.test | customer | `SEED_CUSTOMER1_PASSWORD` |
| bob@unimart.test | customer | `SEED_CUSTOMER2_PASSWORD` |

`npm run db:reset` deletes the database and seeds it again. Stop the backend first.

## Security tests
Import `documentation/unimart-auth.postman_collection.json` into Postman.
Turn off Settings > General > SSL certificate verification (turn it on again afterwards).
Enter the seed passwords in the collection variables (do not commit an export containing them).
Restart the backend, then run the whole collection in order. `npm run events` shows the security log.

Search tests (Phase 1 collection, still valid): import `documentation/unimart-search.postman_collection.json`, wait one minute after any
earlier searches, then run the collection in order. The last request triggers the rate limit.

## Phase 2: product catalogue, search and security

| Route | Purpose |
|---|---|
| `GET /api/products` | Active products. `?q=text` searches name and description (case-insensitive, at most 100 characters, plain text). An empty search shows everything. At most 50 results. |
| `GET /api/products/:id` | One product. The id must be a whole number; unknown or inactive products both return 404. |
| `GET /api/product-images/:file` | Product pictures (files in `backend/public/product-images`). |

Website: the home page is the catalogue (cards with picture, price and stock), and `/products/:id` is the details page.

**Upgrading an existing project** (keep your `backend/.env`, `backend/certs/` and `backend/data/`):
```bash
cd backend
npm install
npm run db:migrate           # also runs by itself when the server starts; saves a backup first
npm run db:seed:products     # optional: adds 8 sample products with pictures, never deletes anything
npm run dev
```
Database changes live in `backend/src/database/migrations/` as numbered `.sql` files. Each runs once, inside a transaction, and is recorded in the `schema_migrations` table. Before the first change to a database that already holds data, a copy is saved in `backend/data/backups/`.

Phase 2 tests: see `postman/PHASE2_POSTMAN_GUIDE.md` (collection and environment are in the same folder). Wait one minute between runs, because the last folder triggers the search rate limit.

## Known limitations
- Sessions and login locks are kept in memory and reset when the backend restarts.
- Registration refuses an email that is already in use, which reveals that it exists. Rate limiting slows this down.
- The certificate is self-signed and for local development only.
- Product pictures are bundled SVG files named in the `products.image_file` column. Uploading pictures comes with admin product management.
- Search has no pagination yet (the first 50 matches are returned).

## Phase 3: cart, checkout and orders
Pages: `/cart`, `/checkout`, `/orders`, `/orders/:id` (customers only). Payment is simulated. Prices and totals are calculated on the server, and `Idempotency-Key` prevents duplicate orders.
Upgrading: keep `backend/.env`, `backend/certs/` and `backend/data/`, then run `npm run db:migrate` in `backend` (also runs on server start).
Testing: see `postman/PHASE3_POSTMAN_GUIDE.md`.
