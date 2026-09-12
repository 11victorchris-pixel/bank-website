# Vicboss Bank

## Separation: frontend vs backend (backend in control)

```text
vicboss-bank-web.html/
├── *.html                  FRONTEND — static pages only (no secrets, no DB)
├── src/css/**              FRONTEND — styles
├── src/js/**               FRONTEND — UX + API calls (backend-first, local fallback)
│   ├── backend-client.js   FRONTEND — the ONLY file that talks to the backend
│   ├── auth-guard.js       FRONTEND — optional gate (accepts backend token)
│   ├── sign-in.js          FRONTEND — backend-first register, local fallback
│   ├── banking.js          FRONTEND — backend-first ledger sync, local fallback
│   ├── admin.js            FRONTEND — backend-first staff login + user list
│   └── main.js             FRONTEND — reads backend /api/config when reachable
├── public/**               FRONTEND — logo, favicon, manifest
└── backend/                BACKEND — owns EVERYTHING (in control of frontend)
    ├── server.js           BACKEND — Express API + serves ../ as static
    ├── package.json        BACKEND — express + cors only
    ├── data/db.json        BACKEND — users, balances, tx, referrals, tokens
    └── README.md           BACKEND — run guide
```

Rule: **the frontend never makes decisions the backend hasn't approved.**
Passwords are hashed in the backend (SHA-256 + salt via Node `crypto`),
balances/transfers/withdrawals/referrals are validated and stored in
`backend/data/db.json`, and the admin passcode (`ADMIN_PASSCODE`,
default `vicboss1234#`) lives only in the backend environment.

## Run with backend (recommended — backend controls frontend)

```powershell
cd backend
npm install
npm start
# open http://localhost:3000  (backend serves the frontend + /api/*)
```

API: `GET /api/health`, `GET /api/config`,
`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`,
`GET /api/account/balance`, `GET /api/account/transactions`,
`POST /api/account/transfer`, `POST /api/account/withdraw`,
`GET|POST /api/account/referrals`,
`POST /api/admin/login`, `GET /api/admin/users`, `DELETE /api/admin/users[/:email]`.

Frontend tokens: `vicboss-token` (user), `vicboss-admin-token` (staff).

## Run without backend (offline demo fallback)

Open any `*.html` directly or host the root as static files. The frontend
detects the missing backend via `VicbossBackend.isBackendAvailable()` and uses
the legacy `localStorage` demo mode (`vicboss-users`, `vicboss-balances`,
`vicboss-tx-*`). Reconnect the backend and it becomes authoritative again.

## Project Structure (legacy map)

```text
|-- index.html              Homepage shell (public, sign-in optional)
|-- sign-in.html            Optional register / login (backend-first)
|-- dashboard.html          Balance + activity (backend-first sync)
|-- transfer.html           Transfers (POST /api/account/transfer first)
|-- withdraw.html           Withdrawals (POST /api/account/withdraw first)
|-- refer.html              Referrals (GET/POST /api/account/referrals)
|-- admin.html              Staff dashboard (not linked in site navigation)
|-- public/                 Local logo, favicon, manifest, and image assets
|-- src/css/styles.css      Homepage styles
|-- src/css/sign-in.css     Sign-in styles
|-- src/css/banking.css     Banking pages styles
|-- src/css/admin.css       Admin styles
|-- src/js/main.js          Homepage markup and interactions
|-- src/js/sign-in.js       Sign-in form and WhatsApp action
|-- src/js/banking.js       Shared balances / ledger
|-- src/js/admin.js         Staff table
|-- src/js/auth-guard.js    Shared guard
|-- src/js/backend-client.js Frontend → backend bridge
`-- README.md                This guide
```

## Contact Routing

- Phone: `+2347079057773`
- Email: `88victorchris@gmail.com`
- WhatsApp: `https://wa.me/2347079057773`

The complaint form opens WhatsApp with the customer details and complaint prefilled. The optional sign-in contact action opens a user-reviewed WhatsApp message containing the submitted contact details. The career form is a frontend-only demonstration and does not store data.

## Important Limitations

- This is a demo, not a licensed bank. No real money moves.
- `localStorage` fallback mode is not secure authentication — use the backend.
- WhatsApp opens visibly and the user must review and send the message.
- Sensitive banking information must not be collected through this frontend or sent through WhatsApp.
- The homepage uses external Unsplash images and the Lucide CDN when internet access is available.
