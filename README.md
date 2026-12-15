# UniMart

Secure e-commerce prototype for a Software Engineering project.

## Requirements
Node.js 22.12 or newer.

## Setup
```bash
cd backend
npm install
cp .env.example .env    # Windows: copy .env.example .env
# fill in the three SEED_*_PASSWORD values in .env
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
Open http://localhost:5173

## Demo accounts (development only)
| Email | Role | Password |
|---|---|---|
| admin@unimart.test | admin | `SEED_ADMIN_PASSWORD` |
| alice@unimart.test | customer | `SEED_CUSTOMER1_PASSWORD` |
| bob@unimart.test | customer | `SEED_CUSTOMER2_PASSWORD` |

`npm run db:reset` deletes the database and seeds it again. Stop the backend first.
