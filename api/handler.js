/* Vercel serverless entry — same backend Express app, zero duplication.
 * vercel.json rewrites /api/:path* here; the app's own /api/* routes handle it.
 * (Vercel preserves the original request URL through the rewrite.)
 */
'use strict';

module.exports = require('../backend/app');
