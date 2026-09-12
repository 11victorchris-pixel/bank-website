/* Vicboss Bank shared logic — vanilla JS, demo-only (localStorage, no real auth). */
(function () {
  'use strict';

  var ACCESS_KEY = 'vicboss-access';
  var CURRENT_USER_KEY = 'vicboss-current-user';
  var BALANCES_KEY = 'vicboss-balances';
  var DEFAULT_BALANCE = 4280.64;

  function hasAccess() {
    try {
      return (
        window.localStorage.getItem(ACCESS_KEY) === 'granted' ||
        window.sessionStorage.getItem(ACCESS_KEY) === 'granted'
      );
    } catch (e) {
      return false;
    }
  }

  // Sign-in is OPTIONAL: banking pages work in guest demo mode.
  // Signed-in users get per-email balances; guests share a local demo balance.
  // A gentle prompt (not a redirect) invites guests to create a free demo account.
  var isAuthPage = /sign-in\.html$/.test(window.location.pathname);

  function safeParse(raw, fallback) {
    try {
      var v = JSON.parse(raw);
      return v === null || v === undefined ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }

  function getStore(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (raw === null) return fallback;
      return safeParse(raw, fallback);
    } catch (e) {
      return fallback;
    }
  }

  function setStore(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) { /* storage full / private mode — ignore */ }
  }

  function getCurrentEmail() {
    try {
      var direct = window.localStorage.getItem(CURRENT_USER_KEY);
      if (direct && direct.indexOf('@') > -1) return direct.trim().toLowerCase();
      // Fall back to the most recently registered demo user.
      var users = getStore('vicboss-users', []);
      if (Array.isArray(users) && users.length) {
        var last = users[users.length - 1];
        var email = typeof last === 'string' ? last : last && last.email;
        if (email && email.indexOf('@') > -1) return String(email).trim().toLowerCase();
      }
      return 'demo@vicboss.bank';
    } catch (e) {
      return 'demo@vicboss.bank';
    }
  }

  function getUserName(email) {
    var users = getStore('vicboss-users', []);
    if (Array.isArray(users)) {
      for (var i = users.length - 1; i >= 0; i--) {
        var u = users[i];
        if (u && typeof u === 'object' && u.email &&
            String(u.email).toLowerCase() === email && u.name) {
          return u.name;
        }
      }
    }
    var prefix = email.split('@')[0] || 'there';
    prefix = prefix.replace(/[._-]+/g, ' ').trim() || 'there';
    return prefix.replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }

  function txKey(email) { return 'vicboss-tx-' + email.toLowerCase(); }

  function seedTransactions(email) {
    var now = Date.now();
    var day = 86400000;
    return [
      { id: 'tx-seed-1', type: 'credit', amount: 1500.0, label: 'Salary credit — Demo Employer', date: new Date(now - 2 * day).toISOString() },
      { id: 'tx-seed-2', type: 'debit', amount: 86.4, label: 'Grocery purchase — Demo Store', date: new Date(now - 1 * day).toISOString() }
    ];
  }

  function getTransactions(email) {
    var list = getStore(txKey(email), null);
    if (!Array.isArray(list)) {
      list = seedTransactions(email);
      setStore(txKey(email), list);
      // Align the seeded ledger with the default balance on first run.
      var balances = getStore(BALANCES_KEY, {});
      if (balances[email] === undefined) {
        balances[email] = DEFAULT_BALANCE;
        setStore(BALANCES_KEY, balances);
      }
    }
    return list;
  }

  function getBalance(email) {
    var balances = getStore(BALANCES_KEY, {});
    if (typeof balances[email] !== 'number') {
      balances[email] = DEFAULT_BALANCE;
      setStore(BALANCES_KEY, balances);
      getTransactions(email); // ensure ledger exists
    }
    return balances[email];
  }

  function setBalance(email, value) {
    var balances = getStore(BALANCES_KEY, {});
    balances[email] = Math.round(value * 100) / 100;
    setStore(BALANCES_KEY, balances);
    renderBalance();
  }

  function addTx(type, amount, label) {
    var email = VicbossBank.currentUser.email;
    var list = getTransactions(email);
    var entry = {
      id: 'tx-' + Date.now(),
      type: type === 'credit' ? 'credit' : 'debit',
      amount: Math.round(Math.abs(Number(amount)) * 100) / 100,
      label: String(label || (type === 'credit' ? 'Credit' : 'Debit')),
      date: new Date().toISOString()
    };
    list.unshift(entry);
    setStore(txKey(email), list);
    var bal = getBalance(email);
    var next = entry.type === 'credit' ? bal + entry.amount : bal - entry.amount;
    setBalance(email, next);
    renderRecentTx();
    return entry;
  }

  function formatMoney(amount) {
    return '$' + Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function formatNaira(amount) {
    return 'NGN ' + Number(amount).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function formatDate(iso) {
    try {
      return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
    } catch (e) { return ''; }
  }

  function referralCode(email) {
    var clean = email.replace(/[^a-z0-9]/gi, '').toUpperCase();
    var suffix = (clean + 'XXXX').slice(0, 4);
    return 'VIC-' + suffix;
  }

  function renderBalance() {
    var els = document.querySelectorAll('[data-balance]');
    if (!els.length) return;
    var bal = getBalance(VicbossBank.currentUser.email);
    els.forEach(function (el) {
      if (el.getAttribute('data-masked') === 'true') {
        el.textContent = '••••••';
      } else if (el.hasAttribute('data-naira')) {
        el.textContent = formatNaira(bal);
      } else {
        el.textContent = formatMoney(bal);
      }
    });
    var nairaEls = document.querySelectorAll('[data-balance-naira]');
    nairaEls.forEach(function (el) { el.textContent = formatNaira(bal); });
  }

  function txRow(t) {
    var isCredit = t.type === 'credit';
    var badge = isCredit
      ? '<span class="tx-badge tx-credit"><i data-lucide="arrow-down-left"></i>Credit</span>'
      : '<span class="tx-badge tx-debit"><i data-lucide="arrow-up-right"></i>Debit</span>';
    var amt = isCredit
      ? '<span class="amount-pos">+' + formatMoney(t.amount) + '</span>'
      : '<span class="amount-neg">-' + formatMoney(t.amount) + '</span>';
    return '<tr><td>' + badge + '</td><td>' + escapeHtml(t.label) +
      '<br><small style="color:#65716e">' + formatDate(t.date) + '</small></td><td style="text-align:right">' + amt + '</td></tr>';
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function renderRecentTx(limit) {
    var container = document.querySelector('[data-recent-tx]');
    if (!container) return;
    var list = getTransactions(VicbossBank.currentUser.email).slice(0, limit || 6);
    if (!list.length) {
      container.innerHTML = '<tr><td colspan="3" style="text-align:center;color:#65716e">No transactions yet. Your transfers and withdrawals will appear here.</td></tr>';
    } else {
      container.innerHTML = list.map(txRow).join('');
    }
    if (window.lucide) window.lucide.createIcons();
  }

  function logout() {
    try {
      window.localStorage.removeItem(ACCESS_KEY);
      window.sessionStorage.removeItem(ACCESS_KEY);
      window.localStorage.removeItem('vicboss-current-user');
      if (window.VicbossBackend) window.VicbossBackend.clearTokens();
      else { window.localStorage.removeItem('vicboss-token'); window.localStorage.removeItem('vicboss-admin-token'); }
    } catch (e) { /* ignore */ }
    window.location.replace('./sign-in.html');
  }

  function initNav() {
    var toggle = document.querySelector('[data-menu-toggle]');
    var menu = document.querySelector('[data-mobile-nav]');
    if (toggle && menu) {
      toggle.addEventListener('click', function () {
        var open = menu.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        toggle.innerHTML = '<i data-lucide="' + (open ? 'x' : 'menu') + '" aria-hidden="true"></i>';
        if (window.lucide) window.lucide.createIcons();
      });
      menu.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () { menu.classList.remove('is-open'); });
      });
    }
    document.querySelectorAll('[data-logout]').forEach(function (btn) {
      btn.addEventListener('click', function (e) { e.preventDefault(); logout(); });
    });
  }

  function initTilt() {
    var card = document.querySelector('[data-tilt]');
    if (!card || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var reset = function () { card.style.transform = ''; };
    card.addEventListener('pointermove', function (e) {
      var b = card.getBoundingClientRect();
      var rx = ((e.clientY - b.top) / b.height - 0.5) * -10;
      var ry = ((e.clientX - b.left) / b.width - 0.5) * 12;
      card.style.transform = 'perspective(800px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-4px)';
    });
    card.addEventListener('pointerleave', reset);
  }

  function initBalanceToggle() {
    var btn = document.querySelector('[data-toggle-balance]');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var el = document.querySelector('[data-balance]');
      if (!el) return;
      var masked = el.getAttribute('data-masked') === 'true';
      el.setAttribute('data-masked', String(!masked));
      btn.innerHTML = '<i data-lucide="' + (masked ? 'eye' : 'eye-off') + '" aria-hidden="true"></i>';
      if (window.lucide) window.lucide.createIcons();
      renderBalance();
    });
  }

  function init() {
    var email = getCurrentEmail();
    window.VicbossBank = {
      currentUser: { email: email, name: getUserName(email) },
      getBalance: function () { return getBalance(email); },
      setBalance: function (v) { return setBalance(email, v); },
      addTx: addTx,
      // Backend-first writes: try backend API, fall back to local ledger.
      addTxViaBackend: function (kind, payload) {
        var B = (typeof window !== 'undefined' && window.VicbossBackend) || null;
        if (!B || !B.token) return Promise.reject(new Error('backend-unavailable'));
        var call = kind === 'transfer' ? B.transfer(payload) : B.withdraw(payload);
        return call.then(function (data) {
          if (data && typeof data.balance === 'number') {
            var balances = getStore(BALANCES_KEY, {});
            balances[email] = Math.round(Number(data.balance) * 100) / 100;
            setStore(BALANCES_KEY, balances);
            renderBalance();
          }
          var tx = (data && (data.transaction || data.referral)) || null;
          if (tx && tx.id && tx.label) {
            var list = getTransactions(email);
            list.unshift({ id: tx.id, type: tx.type || 'credit', amount: tx.amount || 0, label: tx.label, date: tx.date || new Date().toISOString() });
            setStore(txKey(email), list);
            renderRecentTx(6);
          } else if (B) {
            B.transactions().then(function (d) {
              if (d && Array.isArray(d.transactions)) { setStore(txKey(email), d.transactions.slice(0, 50)); renderRecentTx(6); }
            }).catch(function () {});
          }
          return data;
        });
      },
      getTransactions: function () { return getTransactions(email); },
      formatMoney: formatMoney,
      formatNaira: formatNaira,
      referralCode: function () { return referralCode(email); },
      logout: logout,
      renderBalance: renderBalance,
      renderRecentTx: renderRecentTx
    };
    // Ensure stores exist before first paint.
    getBalance(email);
    getTransactions(email);

    document.querySelectorAll('[data-user-name]').forEach(function (el) {
      el.textContent = window.VicbossBank.currentUser.name;
    });
    document.querySelectorAll('[data-user-email]').forEach(function (el) {
      el.textContent = email;
    });

    initNav();
    initTilt();
    initBalanceToggle();
    renderBalance();
    renderRecentTx(6);
    syncFromBackend();
    if (!isAuthPage && !hasAccess()) showGuestPrompt();
    if (window.lucide) window.lucide.createIcons();
  }

  // BACKEND-FIRST: when served by the backend and signed in (vicboss-token),
  // the backend ledger is authoritative — pull it over the local cache.
  function syncFromBackend() {
    try {
      var B = (typeof window !== 'undefined' && window.VicbossBackend) || null;
      if (!B || !B.token) return;
      B.isBackendAvailable().then(function (ok) {
        if (!ok) return;
        B.balance().then(function (data) {
          if (data && typeof data.balance === 'number') {
            var email = VicbossBank.currentUser.email;
            var balances = getStore(BALANCES_KEY, {});
            balances[email] = Math.round(Number(data.balance) * 100) / 100;
            setStore(BALANCES_KEY, balances);
            renderBalance();
          }
        }).catch(function () {});
        B.transactions().then(function (data) {
          if (data && Array.isArray(data.transactions)) {
            var email = VicbossBank.currentUser.email;
            setStore(txKey(email), data.transactions.slice(0, 50));
            renderRecentTx(6);
          }
        }).catch(function () {});
      }).catch(function () {});
    } catch (e) {}
  }

  function showGuestPrompt() {
    if (document.querySelector('[data-guest-banner]')) return;
    var bar = document.createElement('div');
    bar.setAttribute('data-guest-banner', 'true');
    bar.setAttribute('role', 'note');
    bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center;margin:0 auto;max-width:1180px;padding:10px 18px;background:#fff8e1;border:1px solid #e0b52f;border-radius:10px;font-size:.82rem;color:#123c35';
    bar.innerHTML = '<i data-lucide="info" aria-hidden="true" style="width:16px"></i><span>You are browsing as a <strong>guest</strong> — balances are demo-only on this device.</span>';
    var link = document.createElement('a');
    link.href = './sign-in.html';
    link.textContent = 'Create a free demo account to save your activity';
    link.style.cssText = 'font-weight:700;text-decoration:underline;text-underline-offset:3px';
    bar.appendChild(link);
    var main = document.querySelector('main');
    if (main && main.parentNode) main.parentNode.insertBefore(bar, main);
    else document.body.insertBefore(bar, document.body.firstChild);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
