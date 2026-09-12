/* Vicboss Bank — shared auth guard (demo only, not real security).
 *
 * Storage keys:
 *   - "vicboss-access"       : "granted" when a user has completed the sign-in gate.
 *                              Mirrored in both localStorage and sessionStorage for
 *                              backward compatibility with index.html / main.js.
 *   - "vicboss-current-user" : email (lowercased) of the signed-in user.
 *   - "vicboss-users"        : JSON array of user objects in localStorage.
 *
 * Usage as classic script (no modules needed):
 *   <script src="./src/js/auth-guard.js"></script>
 *   <script>
 *     VicbossAuth.requireAuth(); // redirects to sign-in.html when not authed
 *     const user = VicbossAuth.getCurrentUser();
 *   </script>
 *
 * Usage as a module (side-effect import — same file, no extra build step):
 *   <script type="module">
 *     import "./src/js/auth-guard.js";
 *     const { requireAuth, getCurrentUser, logout } = window.VicbossAuth;
 *     requireAuth();
 *   </script>
 *   (Named ESM `import { requireAuth } from ...` is intentionally avoided so the
 *   file stays valid as a classic script; `export` syntax would break classic
 *   <script> loading. The window.VicbossAuth namespace works in both modes.
 *   CommonJS is also supported via module.exports when available.)
 */
(function (global) {
  'use strict';

  var ACCESS_KEY = 'vicboss-access';
  var CURRENT_USER_KEY = 'vicboss-current-user';
  var USERS_KEY = 'vicboss-users';
  var SESSION_ONLY_LEGACY = true; // index.html gate reads sessionStorage only (owned by another agent).

  function safeGet(store, key) {
    try {
      if (!store) return null;
      return store.getItem(key);
    } catch (err) {
      return null;
    }
  }

  function safeSet(store, key, value) {
    try {
      if (!store) return;
      store.setItem(key, value);
    } catch (err) {
      /* storage unavailable (private mode etc.) — auth simply stays locked */
    }
  }

  function safeRemove(store, key) {
    try {
      if (!store) return;
      store.removeItem(key);
    } catch (err) {
      /* ignore */
    }
  }

  function getStore(name) {
    try {
      if (name === 'session') return global.sessionStorage || null;
      return global.localStorage || null;
    } catch (err) {
      return null;
    }
  }

  function readUsers() {
    try {
      var raw = safeGet(getStore('local'), USERS_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function isAuthenticated() {
    var access = safeGet(getStore('local'), ACCESS_KEY);
    var current = safeGet(getStore('local'), CURRENT_USER_KEY);
    if (access === 'granted' && !!current && String(current).trim().length > 0) return true;
    // Backend-first: a backend user token also counts (backend verifies it on /api calls).
    try {
      if (safeGet(getStore('local'), 'vicboss-token')) return true;
    } catch (err) {}
    return false;
  }

  function getCurrentUser() {
    var email = safeGet(getStore('local'), CURRENT_USER_KEY);
    if (!email) return null;
    var normalized = String(email).trim().toLowerCase();
    if (!normalized) return null;
    var users = readUsers();
    for (var i = 0; i < users.length; i++) {
      var u = users[i] || {};
      var uEmail = String(u.email || '').trim().toLowerCase();
      if (uEmail && uEmail === normalized) return u;
    }
    // Session exists but full profile not found (e.g. storage cleared) —
    // return a minimal object so callers can still display the email.
    return { email: normalized };
  }

  function requireAuth(redirect) {
    var target = redirect || 'sign-in.html';
    if (!isAuthenticated()) {
      try {
        window.location.replace(target);
      } catch (err) {
        global.location.href = target;
      }
      return false;
    }
    return true;
  }

  function logout(redirect) {
    var target = redirect || 'sign-in.html';
    safeRemove(getStore('local'), ACCESS_KEY);
    safeRemove(getStore('session'), ACCESS_KEY);
    safeRemove(getStore('local'), CURRENT_USER_KEY);
    safeRemove(getStore('local'), 'vicboss-token');
    safeRemove(getStore('local'), 'vicboss-admin-token');
    try {
      window.location.replace(target);
    } catch (err) {
      global.location.href = target;
    }
  }

  // Back-compat helper: older gate only sets sessionStorage. Mirror it to
  // localStorage when possible so upgraded checks keep working.
  function migrateSessionGrant() {
    try {
      var sessionAccess = safeGet(getStore('session'), ACCESS_KEY);
      var localAccess = safeGet(getStore('local'), ACCESS_KEY);
      if (sessionAccess === 'granted' && localAccess !== 'granted') {
        safeSet(getStore('local'), ACCESS_KEY, 'granted');
      }
    } catch (err) {
      /* ignore */
    }
  }

  var api = {
    ACCESS_KEY: ACCESS_KEY,
    CURRENT_USER_KEY: CURRENT_USER_KEY,
    USERS_KEY: USERS_KEY,
    isAuthenticated: isAuthenticated,
    requireAuth: requireAuth,
    getCurrentUser: getCurrentUser,
    logout: logout,
    readUsers: readUsers,
    migrateSessionGrant: migrateSessionGrant
  };

  migrateSessionGrant();

  global.VicbossAuth = api;
  if (typeof globalThis !== 'undefined') {
    try {
      globalThis.VicbossAuth = api;
    } catch (err) {
      /* ignore */
    }
  }
  // CommonJS (Node tooling / tests) — classic browsers ignore this branch safely.
  try {
    if (typeof module !== 'undefined' && module && module.exports) {
      module.exports = api;
    }
  } catch (err) {
    /* `module` is not defined in browsers — expected */
  }
})(typeof window !== 'undefined' ? window : globalThis);
