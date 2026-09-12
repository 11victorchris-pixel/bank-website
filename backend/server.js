/* Vicboss Bank — local dev server (NOT used on Vercel).
 *
 * Local:  cd backend && npm install && npm start   → http://localhost:3000
 * Vercel: api/handler.js requires backend/app.js instead. Vercel serves the
 *         static frontend itself, so the static block below is skipped there
 *         (it only runs when this file is executed directly).
 */
'use strict';

const path = require('path');
const express = require('express');
const app = require('./app');

const PORT = Number(process.env.PORT || 3000);
const FRONTEND_DIR = process.env.FRONTEND_DIR
  ? path.resolve(__dirname, process.env.FRONTEND_DIR)
  : path.resolve(__dirname, '..');

// Static frontend + SPA fallback (local dev only; Vercel's CDN does this).
app.use(express.static(FRONTEND_DIR, { extensions: ['html'] }));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(FRONTEND_DIR, 'index.html'), (err) => { if (err) next(err); });
});

app.listen(PORT, () => {
  console.log('[backend] Vicboss Bank backend in control on http://localhost:' + PORT);
  console.log('[backend] Frontend served from: ' + FRONTEND_DIR);
  console.log('[backend] API at http://localhost:' + PORT + '/api/health');
});
