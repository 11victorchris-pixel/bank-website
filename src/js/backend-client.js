/* Vicboss Bank — FRONTEND API client (backend-first, local fallback).
 *
 * SEPARATION:
 *   Frontend = static pages, styles, UX. Holds NO secrets, makes NO rules.
 *   Backend  = backend/server.js. Owns users, passwords, balances, tx, admin.
 *
 * This client ALWAYS tries the backend first (same-origin /api/* when served
 * by `node backend/server.js`, or http://localhost:3000/api/* during dev).
 * If the backend is unreachable (file://, static host), it reports
 * `available:false` and callers fall back to the legacy localStorage demo mode.
 *
 * Tokens: localStorage "vicboss-token" (user), "vicboss-admin-token" (staff).
 */
(function (global) {
  'use strict';

  // ONE-TIME SITE RESET (2026-09-12): wipe all previously saved demo data so
  // the site starts fresh. Runs once per browser, then sets the reset flag.
  try {
    if (!global.localStorage.getItem('vicboss-reset-v1')) {
      var legacyKeys = [
        'vicboss-users', 'vicboss-access', 'vicboss-current-user',
        'vicboss-balances', 'vicboss-referrals',
        'vicboss-token', 'vicboss-admin-token', 'vicboss-admin'
      ];
      legacyKeys.forEach(function (k) {
        try { global.localStorage.removeItem(k); } catch (e) {}
      });
      // Per-user ledgers: vicboss-tx-<email>
      try {
        var toDrop = [];
        for (var i = 0; i < global.localStorage.length; i++) {
          var k = global.localStorage.key(i);
          if (k && (k.indexOf('vicboss-tx-') === 0 || k.indexOf('vicboss-') === 0)) toDrop.push(k);
        }
        toDrop.forEach(function (k) {
          try { global.localStorage.removeItem(k); } catch (e) {}
        });
      } catch (e) {}
      try { global.sessionStorage.removeItem('vicboss-access'); } catch (e) {}
      try { global.localStorage.setItem('vicboss-reset-v1', 'done'); } catch (e) {}
    }
  } catch (e) { /* storage unavailable — nothing saved, nothing to reset */ }

  var TOKEN_KEY = 'vicboss-token';
  var ADMIN_TOKEN_KEY = 'vicboss-admin-token';
  var memory = { available: null, config: null };

  function storeGet(k) { try { return global.localStorage.getItem(k); } catch (e) { return null; } }
  function storeSet(k, v) { try { global.localStorage.setItem(k, v); } catch (e) {} }
  function storeDel(k) { try { global.localStorage.removeItem(k); } catch (e) {} }

  // Candidate API bases: same-origin first (backend serving frontend), then localhost dev.
  function bases() {
    var list = [];
    try {
      if (global.location && /^https?:$/.test(global.location.protocol)) list.push('');
    } catch (e) {}
    list.push('http://localhost:3000');
    return list;
  }

  function withTimeout(promise, ms) {
    return Promise.race([
      promise,
      new Promise(function (_, reject) {
        setTimeout(function () { reject(new Error('timeout')); }, ms || 3500);
      })
    ]);
  }

  function request(base, path, options) {
    var url = (base || '') + '/api' + path;
    var headers = { 'Content-Type': 'application/json' };
    var token = storeGet(TOKEN_KEY);
    if (token && !(options && options.noAuth)) headers.Authorization = 'Bearer ' + token;
    if (options && options.adminToken) headers['x-admin-token'] = options.adminToken;
    return withTimeout(fetch(url, {
      method: (options && options.method) || 'GET',
      headers: headers,
      body: options && options.body ? JSON.stringify(options.body) : undefined
    })).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok) throw new Error((data && data.error) || ('Request failed (' + res.status + ')'));
        return data;
      });
    });
  }

  // Try each base until one answers /api/health.
  function detectBase() {
    var chain = Promise.reject(new Error('no backend'));
    bases().forEach(function (base) {
      chain = chain.catch(function () {
        return withTimeout(fetch((base || '') + '/api/health', { cache: 'no-store' }), 2500)
          .then(function (res) {
            if (!res.ok) throw new Error('unhealthy');
            memory.available = true;
            memory.base = base || '';
            return memory.base;
          });
      });
    });
    return chain.then(
      function (base) { return base; },
      function () { memory.available = false; throw new Error('backend-unreachable'); }
    );
  }

  function api(path, options) {
    var run = function (base) { return request(base, path, options); };
    if (memory.base !== undefined && memory.available) {
      return memory.available ? run(memory.base) : Promise.reject(new Error('backend-unreachable'));
    }
    return detectBase().then(run);
  }

  var Backend = {
    get token() { return storeGet(TOKEN_KEY); },
    get adminToken() { return storeGet(ADMIN_TOKEN_KEY); },
    isBackendAvailable: function () {
      if (memory.available !== null) return Promise.resolve(memory.available);
      return detectBase().then(function () { return true; }).catch(function () { return false; });
    },
    getConfig: function () {
      if (memory.config) return Promise.resolve(memory.config);
      return api('/config').then(function (cfg) { memory.config = cfg; return cfg; });
    },
    register: function (values) {
      return api('/auth/register', { method: 'POST', noAuth: true, body: values }).then(function (data) {
        if (data && data.token) storeSet(TOKEN_KEY, data.token);
        return data;
      });
    },
    login: function (email, password) {
      return api('/auth/login', { method: 'POST', noAuth: true, body: { email: email, password: password } }).then(function (data) {
        if (data && data.token) storeSet(TOKEN_KEY, data.token);
        return data;
      });
    },
    me: function () { return api('/auth/me'); },
    balance: function () { return api('/account/balance'); },
    transactions: function () { return api('/account/transactions'); },
    transfer: function (payload) { return api('/account/transfer', { method: 'POST', body: payload }); },
    withdraw: function (payload) { return api('/account/withdraw', { method: 'POST', body: payload }); },
    referrals: function () { return api('/account/referrals'); },
    addReferral: function (friendName) { return api('/account/referrals', { method: 'POST', body: { friendName: friendName } }); },
    adminLogin: function (passcode) {
      return api('/admin/login', { method: 'POST', noAuth: true, body: { passcode: passcode } }).then(function (data) {
        if (data && data.adminToken) storeSet(ADMIN_TOKEN_KEY, data.adminToken);
        return data;
      });
    },
    adminUsers: function () {
      return api('/admin/users', { adminToken: storeGet(ADMIN_TOKEN_KEY) });
    },
    adminDelete: function (email) {
      return api('/admin/users/' + encodeURIComponent(email), { method: 'DELETE', adminToken: storeGet(ADMIN_TOKEN_KEY) });
    },
    adminClear: function () {
      return api('/admin/users', { method: 'DELETE', adminToken: storeGet(ADMIN_TOKEN_KEY) });
    },
    clearTokens: function () { storeDel(TOKEN_KEY); storeDel(ADMIN_TOKEN_KEY); }
  };

  global.VicbossBackend = Backend;
})(typeof window !== 'undefined' ? window : globalThis);
