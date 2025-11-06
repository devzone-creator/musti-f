# Recap - E-commerce Backend (Node.js + Express)

This repository contains a Node.js + Express backend skeleton for an e-commerce platform.

Features included now:
- User authentication (register / login) with JWT
- Products CRUD with image upload (Multer)
- Cart management (add / list / remove)
- Order creation from cart and order listing
- Activity logs and date-range querying for orders/logs
- Neon DB (Postgres) integration via `DATABASE_URL`

Files added:
- `src/server.js` - main server file
- `src/config/db.js` - Postgres pool helper
- `src/scripts/initDb.js` - create necessary tables
- `src/middleware/auth.js` - JWT middleware
- `src/controllers/*` and `src/routes/*` - auth, products, cart, orders

Environment variables (.env):
- PORT (default 5000)
- JWT_SECRET - secret used to sign JWTs
- DATABASE_URL - Neon / Postgres connection string
- STRIPE_SECRET_KEY - (set this when ready; payment integration will be added last)
 - CLIENT_URL or CLIENT_URLS - allowed frontend origin(s) (e.g. http://localhost:5173 or comma-separated list)

How to run locally (development):

1. Install dependencies (you've likely done this already):

```powershell
npm install
```

2. Create a `.env` file in the project root with the variables above.

3. Start the server:

```powershell
npm run dev
```

CORS and front-end tips
- The server accepts `CLIENT_URL` (single origin) or `CLIENT_URLS` (comma-separated list). Set this to your frontend URL(s) when running locally (for example `http://localhost:5173` for Vite).
- The server sends and accepts cookies for refresh tokens. The frontend must use `fetch`/axios with credentials to allow httpOnly cookies.

Notes:
- If `DATABASE_URL` is not set, DB-related endpoints will return an error but the server will still run. This lets you develop routes and test behavior without a DB.
- Image uploads are stored in the `uploads/` folder. Make sure your frontend posts `multipart/form-data` with the file field named `image` for product creation.
-- Stripe integration (payment flows) will be added as a final step; payment endpoints are currently deferred while core features are stabilized. Leave your `STRIPE_SECRET_KEY` ready in `.env` when we implement it.

Next recommended steps:
- Provide your `DATABASE_URL` (Neon) and `STRIPE_SECRET_KEY` in `.env`.
- Create an admin user directly in the DB or via a quick script (we can add an admin creation route if you prefer).
- Test register/login and protected routes using Postman or the frontend.

If you want, I can now:
- Add a small admin bootstrap (create admin user if none exists)
- Add a simple test script to run a smoke test against the endpoints
- Implement Stripe-based payment flow (last)

Tell me which of those you'd like next, or paste your STRIPE key now and I will add it to `.env` for you.
