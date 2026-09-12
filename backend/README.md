# Vicboss Bank — Backend

The backend **owns and controls** the frontend. The frontend is static and holds no
secrets; every rule lives here.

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

## Run

```powershell
cd backend
npm install
npm start
# open http://localhost:3000  (backend serves ../index.html + /api/*)
```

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
