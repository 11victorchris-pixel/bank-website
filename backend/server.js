/* Vicboss Bank — BACKEND (in control of the frontend).
 *
 * Separation:
 *   FRONTEND = ../*.html, ../src/**, ../public/**  (static, no secrets, no DB)
 *   BACKEND  = backend/server.js + backend/data/db.json (owns ALL data + rules)
 *
 * The backend:
 *   1. Serves the frontend statically (so the backend is the single entry point).
 *   2. Exposes /api/* — the ONLY place where users, passwords, balances,
 *      transactions, referrals and admin access are created/checked/stored.
 *   3. Publishes /api/config so the frontend renders backend-driven flags
 *      (app name, contacts, feature toggles). Frontend must follow it.
 *
 * Run:
 *   cd backend
 *   npm install
 *   npm start            # serves API + frontend on http://localhost:3000
 *
 * Data: backend/data/db.json (JSON file, no native deps). Do not edit by hand
 * while the server is running.
 */
'use strict';

const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const express = require('express');
const cors = require('cors');

const PORT = Number(process.env.PORT || 3000);
const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || 'vicboss1234#';
const TOKEN_SECRET = process.env.TOKEN_SECRET || 'vicboss-dev-secret-change-me';
const DB_PATH = process.env.DB_PATH
  ? path.resolve(__dirname, process.env.DB_PATH)
  : path.join(__dirname, 'data', 'db.json');
const FRONTEND_DIR = process.env.FRONTEND_DIR
  ? path.resolve(__dirname, process.env.FRONTEND_DIR)
  : path.resolve(__dirname, '..');

const CONTACTS = {
  phone: '+2347079057773',
  phoneHref: 'tel:+2347079057773',
  email: '88victorchris@gmail.com',
  emailHref: 'mailto:88victorchris@gmail.com',
  whatsapp: 'https://wa.me/2347079057773'
};

const DEFAULT_BALANCE = 4280.64;

/* ---------------- tiny JSON DB ---------------- */

function defaultDb() {
  return { users: [], balances: {}, transactions: {}, referrals: {}, userTokens: {}, adminTokens: [] };
}

function loadDb() {
  try {
    if (!fs.existsSync(DB_PATH)) return defaultDb();
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    if (!raw.trim()) return defaultDb();
    const parsed = JSON.parse(raw);
    return Object.assign(defaultDb(), parsed);
  } catch (err) {
    console.error('[backend] Could not read DB, starting fresh:', err.message);
    return defaultDb();
  }
}

function saveDb(db) {
  try {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    const tmp = DB_PATH + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
    fs.renameSync(tmp, DB_PATH);
  } catch (err) {
    console.error('[backend] Could not save DB:', err.message);
  }
}

let db = loadDb();
function persist() { saveDb(db); }

/* ---------------- helpers ---------------- */

const normEmail = (e) => String(e || '').trim().toLowerCase();
const isEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || '').trim());
const round2 = (n) => Math.round(Number(n) * 100) / 100;

function hashPassword(password, salt) {
  const s = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.createHash('sha256').update(s + '::' + password).digest('hex');
  return { salt: s, hash };
}

function signToken(payload) {
  // Minimal signed token: base64url(payload).base64url(sig). No external JWT lib needed.
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(body).digest('base64url');
  return body + '.' + sig;
}

function verifyToken(token) {
  try {
    const parts = String(token || '').split('.');
    if (parts.length !== 2) return null;
    const [body, sig] = parts;
    const expect = crypto.createHmac('sha256', TOKEN_SECRET).update(body).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expect);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    return JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  } catch (err) {
    return null;
  }
}

function publicUser(u) {
  if (!u) return null;
  return {
    id: u.id, name: u.name, email: u.email, phone: u.phone,
    reason: u.reason, contactTime: u.contactTime, message: u.message,
    createdAt: u.createdAt, updatedAt: u.updatedAt || u.createdAt
  };
}

function ensureLedger(email) {
  if (typeof db.balances[email] !== 'number') db.balances[email] = DEFAULT_BALANCE;
  if (!Array.isArray(db.transactions[email])) {
    const now = Date.now();
    const day = 86400000;
    db.transactions[email] = [
      { id: 'tx-seed-1', type: 'credit', amount: 1500.0, label: 'Salary credit — Demo Employer', date: new Date(now - 2 * day).toISOString() },
      { id: 'tx-seed-2', type: 'debit', amount: 86.4, label: 'Grocery purchase — Demo Store', date: new Date(now - 1 * day).toISOString() }
    ];
  }
  if (!Array.isArray(db.referrals[email])) db.referrals[email] = [];
}

function referralCode(email) {
  const clean = String(email).replace(/[^a-z0-9]/gi, '').toUpperCase();
  return 'VIC-' + (clean + 'XXXX').slice(0, 4);
}

/* ---------------- app ---------------- */

const app = express();
app.disable('x-powered-by');
app.use(cors());
app.use(express.json({ limit: '256kb' }));

// Health + backend-driven frontend config (frontend MUST follow this).
app.get('/api/health', (req, res) => res.json({ ok: true, backend: 'vicboss-bank', time: new Date().toISOString() }));
app.get('/api/config', (req, res) => res.json({
  backend: true,
  appName: 'Vicboss Bank',
  requireSignIn: false, // browsing is public; sign-in optional, backend still owns data
  contacts: CONTACTS,
  features: { transfers: true, withdrawals: true, referrals: true, cards: true, admin: true },
  currency: { code: 'USD', naira: 'NGN' }
}));

/* ----- auth (backend-owned) ----- */

app.post('/api/auth/register', (req, res) => {
  const { name, email, phone, reason, contactTime, message, password } = req.body || {};
  const em = normEmail(email);
  if (!name || String(name).trim().length < 2) return res.status(400).json({ error: 'Full name is required.' });
  if (!isEmail(em)) return res.status(400).json({ error: 'Valid email is required.' });
  if (String(phone || '').replace(/\D/g, '').length < 7) return res.status(400).json({ error: 'Valid phone is required.' });
  if (!reason) return res.status(400).json({ error: 'Reason is required.' });
  if (!contactTime) return res.status(400).json({ error: 'Preferred contact time is required.' });
  if (!message || String(message).trim().length < 3) return res.status(400).json({ error: 'Message is required.' });
  if (!password || String(password).length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters.' });

  const now = new Date().toISOString();
  let user = db.users.find((u) => normEmail(u.email) === em);
  const { salt, hash } = hashPassword(String(password));
  if (user) {
    Object.assign(user, {
      name: String(name).trim(), phone: String(phone).trim(),
      reason: String(reason).trim(), contactTime: String(contactTime).trim(),
      message: String(message).trim(), passwordHash: hash, salt, updatedAt: now
    });
  } else {
    user = {
      id: 'user-' + Date.now().toString(36) + '-' + crypto.randomBytes(3).toString('hex'),
      name: String(name).trim(), email: em, phone: String(phone).trim(),
      reason: String(reason).trim(), contactTime: String(contactTime).trim(),
      message: String(message).trim(), passwordHash: hash, salt, createdAt: now
    };
    db.users.push(user);
  }
  ensureLedger(em);
  const token = signToken({ email: em, type: 'user', iat: Date.now() });
  db.userTokens[token] = em;
  persist();
  res.json({ token, user: publicUser(user) });
});

app.post('/api/auth/login', (req, res) => {
  const em = normEmail(req.body && req.body.email);
  const password = String((req.body && req.body.password) || '');
  const user = db.users.find((u) => normEmail(u.email) === em);
  if (!user) return res.status(401).json({ error: 'No account for this email on this backend.' });
  const { hash } = hashPassword(password, user.salt);
  if (hash !== user.passwordHash) return res.status(401).json({ error: 'Incorrect password.' });
  ensureLedger(em);
  const token = signToken({ email: em, type: 'user', iat: Date.now() });
  db.userTokens[token] = em;
  persist();
  res.json({ token, user: publicUser(user) });
});

function requireUser(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  const payload = token && verifyToken(token);
  const email = payload && payload.type === 'user' ? normEmail(payload.email) : null;
  if (!email || !db.userTokens[token]) return res.status(401).json({ error: 'Missing or invalid user token. Sign in via the backend.' });
  const user = db.users.find((u) => normEmail(u.email) === email);
  if (!user) return res.status(401).json({ error: 'Account no longer exists.' });
  req.user = user;
  req.token = token;
  ensureLedger(email);
  next();
}

app.get('/api/auth/me', requireUser, (req, res) => res.json({ user: publicUser(req.user) }));

/* ----- accounts (backend-owned ledger) ----- */

app.get('/api/account/balance', requireUser, (req, res) => {
  const email = normEmail(req.user.email);
  res.json({ email, balance: round2(db.balances[email]), naira: round2(db.balances[email]) });
});

app.get('/api/account/transactions', requireUser, (req, res) => {
  const email = normEmail(req.user.email);
  res.json({ transactions: db.transactions[email] || [] });
});

app.post('/api/account/transfer', requireUser, (req, res) => {
  const email = normEmail(req.user.email);
  const { recipient, accountNumber, bank, amount, note } = req.body || {};
  const amt = round2(amount);
  if (!recipient || String(recipient).trim().length < 2) return res.status(400).json({ error: 'Recipient name is required.' });
  if (!/^\d{10}$/.test(String(accountNumber || '').trim())) return res.status(400).json({ error: 'Account number must be 10 digits.' });
  if (!bank) return res.status(400).json({ error: 'Bank is required.' });
  if (!amt || amt <= 0) return res.status(400).json({ error: 'Amount must be greater than zero.' });
  if (amt > db.balances[email]) return res.status(400).json({ error: 'Insufficient demo balance.' });
  const tx = { id: 'tx-' + Date.now(), type: 'debit', amount: amt, label: 'Transfer to ' + String(recipient).trim() + (note ? ' — ' + String(note).trim() : ''), date: new Date().toISOString(), meta: { accountNumber, bank } };
  db.transactions[email].unshift(tx);
  db.balances[email] = round2(db.balances[email] - amt);
  persist();
  res.json({ transaction: tx, balance: db.balances[email] });
});

app.post('/api/account/withdraw', requireUser, (req, res) => {
  const email = normEmail(req.user.email);
  const { amount, method, account } = req.body || {};
  const amt = round2(amount);
  if (!amt || amt <= 0) return res.status(400).json({ error: 'Amount must be greater than zero.' });
  if (!method) return res.status(400).json({ error: 'Method is required.' });
  if (amt > db.balances[email]) return res.status(400).json({ error: 'Insufficient demo balance.' });
  const tx = { id: 'tx-' + Date.now(), type: 'debit', amount: amt, label: 'Withdrawal via ' + String(method) + (account ? ' — ' + String(account) : ''), date: new Date().toISOString(), meta: { method } };
  db.transactions[email].unshift(tx);
  db.balances[email] = round2(db.balances[email] - amt);
  persist();
  res.json({ transaction: tx, balance: db.balances[email] });
});

app.get('/api/account/referrals', requireUser, (req, res) => {
  const email = normEmail(req.user.email);
  res.json({ code: referralCode(email), referrals: db.referrals[email] || [] });
});

app.post('/api/account/referrals', requireUser, (req, res) => {
  const email = normEmail(req.user.email);
  const { friendName } = req.body || {};
  if (!friendName || String(friendName).trim().length < 2) return res.status(400).json({ error: 'Friend name is required.' });
  const entry = { name: String(friendName).trim(), date: new Date().toISOString(), reward: 5 };
  db.referrals[email].unshift(entry);
  // Reward credit, owned by backend.
  const rewardTx = { id: 'tx-' + Date.now(), type: 'credit', amount: 5, label: 'Referral reward — ' + entry.name, date: new Date().toISOString() };
  db.transactions[email].unshift(rewardTx);
  db.balances[email] = round2(db.balances[email] + 5);
  persist();
  res.json({ referral: entry, code: referralCode(email), referrals: db.referrals[email], balance: db.balances[email] });
});

/* ----- admin (backend-owned, passcode never leaves server except via env) ----- */

app.post('/api/admin/login', (req, res) => {
  const { passcode } = req.body || {};
  if (String(passcode) !== ADMIN_PASSCODE) return res.status(401).json({ error: 'Incorrect passcode.' });
  const adminToken = signToken({ type: 'admin', iat: Date.now(), rnd: crypto.randomBytes(8).toString('hex') });
  db.adminTokens.push(adminToken);
  persist();
  res.json({ adminToken });
});

function requireAdmin(req, res, next) {
  const token = req.headers['x-admin-token'] || (req.body && req.body.adminToken) || req.query.adminToken;
  const payload = token && verifyToken(token);
  if (!payload || payload.type !== 'admin' || !db.adminTokens.includes(token)) {
    return res.status(401).json({ error: 'Admin authentication required.' });
  }
  next();
}

app.get('/api/admin/users', requireAdmin, (req, res) => {
  res.json({ total: db.users.length, users: db.users.map(publicUser) });
});

app.delete('/api/admin/users/:email', requireAdmin, (req, res) => {
  const em = normEmail(req.params.email);
  const before = db.users.length;
  db.users = db.users.filter((u) => normEmail(u.email) !== em);
  delete db.balances[em]; delete db.transactions[em]; delete db.referrals[em];
  persist();
  res.json({ deleted: before - db.users.length });
});

app.delete('/api/admin/users', requireAdmin, (req, res) => {
  const count = db.users.length;
  db.users = []; db.balances = {}; db.transactions = {}; db.referrals = {};
  persist();
  res.json({ deleted: count });
});

/* ----- frontend, served + controlled by backend ----- */

app.use(express.static(FRONTEND_DIR, { extensions: ['html'] }));

// SPA-style fallback: unknown non-API GETs serve index.html (backend decides routing).
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(FRONTEND_DIR, 'index.html'), (err) => { if (err) next(err); });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('[backend]', err);
  res.status(500).json({ error: 'Backend error.' });
});

app.listen(PORT, () => {
  console.log('[backend] Vicboss Bank backend in control on http://localhost:' + PORT);
  console.log('[backend] Frontend served from: ' + FRONTEND_DIR);
  console.log('[backend] API at http://localhost:' + PORT + '/api/health');
});
