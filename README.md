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

Search tests: import `documentation/unimart-search.postman_collection.json`, wait one minute after any
earlier searches, then run the collection in order. The last request triggers the rate limit.

## Known limitations
- Sessions and login locks are kept in memory and reset when the backend restarts.
- Registration refuses an email that is already in use, which reveals that it exists. Rate limiting slows this down.
- The certificate is self-signed and for local development only.
