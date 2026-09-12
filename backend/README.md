# Vicboss Bank — Backend

The backend **owns and controls** the frontend. The frontend is static and holds no
secrets; every rule lives here.

## Layout (Vercel-ready, single codebase)

```text
backend/app.js     Express app with ALL /api/* routes (shared)
backend/store.js   Storage: JSON file locally, in-memory on Vercel
backend/server.js  Local dev only: static frontend + listen (NOT used on Vercel)
api/handler.js     Vercel serverless entry: requires backend/app.js
```

## What the backend controls

- Serves the frontend statically (`FRONTEND_DIR`, defaults to `..`)
- Auth: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- Ledger: `GET /api/account/balance`, `GET /api/account/transactions`,
  `POST /api/account/transfer`, `POST /api/account/withdraw`
- Referrals: `GET|POST /api/account/referrals`
- Admin: `POST /api/admin/login` (passcode from `ADMIN_PASSCODE` env),
  `GET /api/admin/users`, `DELETE /api/admin/users/:email`, `DELETE /api/admin/users`
- Frontend flags: `GET /api/config` (contacts, features, `requireSignIn: false`)
- Health: `GET /api/health`

## Run locally

```powershell
cd backend
npm install
npm start
# open http://localhost:3000  (backend serves ../index.html + /api/*)
```

## Deploy on Vercel (frontend + backend, one project)

```text
Root Directory .... folder containing index.html (repo root)
Framework Preset . Other
Build Command .... (empty — static, no build)
Output Directory . (default)
```

Root `package.json` gives Vercel the `express`/`cors` deps for `api/handler.js`;
`vercel.json` rewrites `/api/:path*` to that serverless function. Set these
in the Vercel dashboard under Environment Variables:

```text
ADMIN_PASSCODE=vicboss1234#
TOKEN_SECRET=a-long-random-string
```

Note: Vercel's filesystem is ephemeral, so `store.js` keeps data in memory
there — sign-ins and balances work, but reset on cold start. For permanent
storage, attach an external DB later (only `store.js` needs to change).

Environment (`backend/.env`, see `.env.example`):

```text
PORT=3000
ADMIN_PASSCODE=vicboss1234#
TOKEN_SECRET=change-this-to-a-long-random-string
```

Data persists in `backend/data/db.json` (created on first run).
Frontend tokens: `vicboss-token` (user), `vicboss-admin-token` (staff).
If the backend is unreachable (e.g. opening files directly), the frontend falls
back to its local demo mode — but whenever the backend is reachable it is authoritative.
