/* Vicboss Bank — storage layer (shared by local server + Vercel serverless).
 *
 * Local dev  : JSON file at backend/data/db.json (persists across restarts).
 * Vercel     : the filesystem is read-only/ephemeral, so storage falls back to
 *              in-memory. Data survives warm invocations but resets on cold
 *              start. For permanent data, attach an external DB later — the
 *              rest of the backend talks only to load()/save() below.
 */
'use strict';

const path = require('path');
const fs = require('fs');

const DB_PATH = process.env.DB_PATH
  ? path.resolve(__dirname, process.env.DB_PATH)
  : path.join(__dirname, 'data', 'db.json');

// Vercel sets VERCEL=1 in serverless functions.
const IS_EPHEMERAL = !!process.env.VERCEL;

function defaultDb() {
  return { users: [], balances: {}, transactions: {}, referrals: {}, userTokens: {}, adminTokens: [] };
}

let memoryDb = null;

function load() {
  if (IS_EPHEMERAL) {
    if (!memoryDb) memoryDb = defaultDb();
    return memoryDb;
  }
  try {
    if (!fs.existsSync(DB_PATH)) return defaultDb();
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    if (!raw.trim()) return defaultDb();
    return Object.assign(defaultDb(), JSON.parse(raw));
  } catch (err) {
    console.error('[backend] Could not read DB, starting fresh:', err.message);
    return defaultDb();
  }
}

function save(db) {
  if (IS_EPHEMERAL) {
    memoryDb = db; // warm-instance only; cold starts reset (see header)
    return;
  }
  try {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    const tmp = DB_PATH + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
    fs.renameSync(tmp, DB_PATH);
  } catch (err) {
    console.error('[backend] Could not save DB:', err.message);
  }
}

module.exports = { load, save, IS_EPHEMERAL, DB_PATH };
