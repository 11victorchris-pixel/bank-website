/* Vicboss Bank — admin dashboard (demo only, not real security).
 *
 * Staff passcode is verified locally.
 * On success sets localStorage "vicboss-admin" = "true" to unlock the table.
 * Data source: localStorage "vicboss-users" (array of user objects).
 */
(function () {
  'use strict';

  // Staff passcode — kept in code for this static demo only.
  var ADMIN_PASSCODE = 'vicboss1234#';
  var ADMIN_FLAG_KEY = 'vicboss-admin';
  var USERS_KEY = 'vicboss-users';

  var lockSection = document.querySelector('#admin-lock');
  var dashboardSection = document.querySelector('#admin-dashboard');
  var unlockForm = document.querySelector('#admin-unlock-form');
  var passcodeInput = document.querySelector('#admin-passcode');
  var lockStatus = document.querySelector('#admin-lock-status');
  var statusEl = document.querySelector('#admin-status');
  var searchInput = document.querySelector('#admin-search');
  var sortSelect = document.querySelector('#admin-sort');
  var tbody = document.querySelector('#admin-tbody');
  var cardsWrap = document.querySelector('#admin-cards');

  if (!lockSection || !dashboardSection) return;

  function isUnlocked() {
    try {
      return localStorage.getItem(ADMIN_FLAG_KEY) === 'true';
    } catch (err) {
      return false;
    }
  }

  function setStatus(msg) {
    if (statusEl) statusEl.textContent = msg || '';
  }

  function setLockStatus(msg, isError) {
    if (!lockStatus) return;
    lockStatus.textContent = msg || '';
    lockStatus.classList.toggle('is-error', !!isError);
  }

  function readUsers() {
    try {
      var raw = localStorage.getItem(USERS_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function writeUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function showDashboard(show) {
    lockSection.hidden = show;
    dashboardSection.hidden = !show;
    if (show) render();
    refreshIcons();
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  }

  function filteredUsers() {
    var users = readUsers();
    var q = searchInput ? searchInput.value.trim().toLowerCase() : '';
    if (q) {
      users = users.filter(function (u) {
        var name = String((u || {}).name || '').toLowerCase();
        var email = String((u || {}).email || '').toLowerCase();
        return name.indexOf(q) !== -1 || email.indexOf(q) !== -1;
      });
    }
    var mode = sortSelect ? sortSelect.value : 'newest';
    users = users.slice();
    users.sort(function (a, b) {
      if (mode === 'name') {
        return String(a.name || '').localeCompare(String(b.name || ''));
      }
      var da = new Date(a.createdAt || a.updatedAt || 0).getTime() || 0;
      var db = new Date(b.createdAt || b.updatedAt || 0).getTime() || 0;
      return mode === 'oldest' ? da - db : db - da;
    });
    return users;
  }

  function updateStats(all) {
    var total = all.length;
    var emails = {};
    var week = 0;
    var latest = 0;
    var now = Date.now();
    all.forEach(function (u) {
      var email = String((u || {}).email || '').trim().toLowerCase();
      if (email) emails[email] = true;
      var t = new Date((u || {}).createdAt || (u || {}).updatedAt || 0).getTime();
      if (t) {
        if (t > latest) latest = t;
        if (now - t <= 7 * 24 * 60 * 60 * 1000) week++;
      }
    });
    setText('#stat-total', String(total));
    setText('#stat-week', String(week));
    setText('#stat-emails', String(Object.keys(emails).length));
    setText('#stat-latest', latest ? new Date(latest).toLocaleDateString() : '—');
  }

  function setText(selector, value) {
    var el = document.querySelector(selector);
    if (el) el.textContent = value;
  }

  function render() {
    // BACKEND-FIRST: backend user list is authoritative when staff token exists.
    try {
      var B = (typeof window !== 'undefined' && window.VicbossBackend) || null;
      if (B && B.adminToken) {
        B.adminUsers().then(function (data) {
          if (data && Array.isArray(data.users)) {
            try { localStorage.setItem(USERS_KEY, JSON.stringify(data.users)); } catch (e) {}
            renderLocal();
          }
        }).catch(function () { renderLocal(); });
        return;
      }
    } catch (e) {}
    renderLocal();
  }

  function renderLocal() {
    var all = readUsers();
    var rows = filteredUsers();
    updateStats(all);

    if (!tbody) return;
    tbody.innerHTML = '';

    if (!rows.length) {
      var empty = document.createElement('tr');
      empty.className = 'empty-row';
      var cell = document.createElement('td');
      cell.colSpan = 7;
      cell.textContent = all.length
        ? 'No matches. Try a different name or email.'
        : 'No sign-ups yet. New accounts from the sign-in gate will appear here.';
      empty.appendChild(cell);
      tbody.appendChild(empty);
    } else {
      rows.forEach(function (u) {
        var tr = document.createElement('tr');
        tr.innerHTML =
          '<td data-label="Name"><strong>' + escapeHtml(u.name) + '</strong><span class="row-sub">' + escapeHtml(u.message || '') + '</span></td>' +
          '<td data-label="Email">' + escapeHtml(u.email) + '</td>' +
          '<td data-label="Phone">' + escapeHtml(u.phone) + '</td>' +
          '<td data-label="Reason">' + escapeHtml(u.reason) + '</td>' +
          '<td data-label="Contact time">' + escapeHtml(u.contactTime) + '</td>' +
          '<td data-label="Joined">' + escapeHtml(formatDate(u.createdAt || u.updatedAt)) + '</td>';

        var actionCell = document.createElement('td');
        actionCell.setAttribute('data-label', 'Actions');
        actionCell.className = 'row-actions';
        var del = document.createElement('button');
        del.type = 'button';
        del.className = 'icon-btn icon-btn-danger';
        del.setAttribute('data-email', String(u.email || ''));
        del.setAttribute('aria-label', 'Delete ' + String(u.email || 'user'));
        del.innerHTML = '<i data-lucide="trash-2" aria-hidden="true"></i>';
        del.addEventListener('click', function () {
          deleteUser(String(u.email || ''));
        });
        actionCell.appendChild(del);
        tr.appendChild(actionCell);
        tbody.appendChild(tr);
      });
    }

    renderCards(rows);
    setStatus(rows.length ? 'Showing ' + rows.length + ' of ' + all.length + ' sign-up(s).' : '');
    refreshIcons();
  }

  function renderCards(rows) {
    if (!cardsWrap) return;
    cardsWrap.innerHTML = '';
    rows.forEach(function (u) {
      var card = document.createElement('article');
      card.className = 'user-card';
      card.innerHTML =
        '<div class="user-card-head"><span class="avatar">' + escapeHtml(initials(u.name)) + '</span>' +
        '<div><strong>' + escapeHtml(u.name) + '</strong><span>' + escapeHtml(u.email) + '</span></div></div>' +
        '<dl>' +
        '<div><dt>Phone</dt><dd>' + escapeHtml(u.phone || '—') + '</dd></div>' +
        '<div><dt>Reason</dt><dd>' + escapeHtml(u.reason || '—') + '</dd></div>' +
        '<div><dt>Contact time</dt><dd>' + escapeHtml(u.contactTime || '—') + '</dd></div>' +
        '<div><dt>Joined</dt><dd>' + escapeHtml(formatDate(u.createdAt || u.updatedAt)) + '</dd></div>' +
        (u.message ? '<div class="card-message"><dt>Message</dt><dd>' + escapeHtml(u.message) + '</dd></div>' : '') +
        '</dl>';
      var actions = document.createElement('div');
      actions.className = 'user-card-actions';
      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'btn btn-danger-ghost btn-sm';
      del.innerHTML = '<i data-lucide="trash-2" aria-hidden="true"></i><span>Delete</span>';
      del.addEventListener('click', function () {
        deleteUser(String(u.email || ''));
      });
      actions.appendChild(del);
      card.appendChild(actions);
      cardsWrap.appendChild(card);
    });
  }

  function initials(name) {
    var parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  }

  function deleteUser(email) {
    var key = String(email || '').trim().toLowerCase();
    if (!key) return;
    if (!window.confirm('Delete sign-up for ' + email + '?')) return;
    var users = readUsers().filter(function (u) {
      return String((u || {}).email || '').trim().toLowerCase() !== key;
    });
    try {
      writeUsers(users);
      setStatus('Deleted ' + email + '.');
    } catch (err) {
      setStatus('Could not delete — browser storage is unavailable.');
    }
    render();
  }

  function exportCSV() {
    var rows = filteredUsers();
    if (!rows.length) {
      setStatus('Nothing to export.');
      return;
    }
    var headers = ['id', 'name', 'email', 'phone', 'reason', 'contactTime', 'message', 'createdAt'];
    var lines = [headers.join(',')];
    rows.forEach(function (u) {
      lines.push(headers.map(function (h) {
        var v = u[h] == null ? '' : String(u[h]);
        // Never export password hashes.
        if (/password/i.test(h)) return '';
        return '"' + v.replace(/"/g, '""') + '"';
      }).join(','));
    });
    var blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'vicboss-users-' + new Date().toISOString().slice(0, 10) + '.csv';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(url);
      a.remove();
    }, 500);
    setStatus('Exported ' + rows.length + ' row(s) to CSV.');
  }

  function clearAll() {
    var users = readUsers();
    if (!users.length) {
      setStatus('Nothing to clear.');
      return;
    }
    if (!window.confirm('Delete ALL ' + users.length + ' sign-up(s)? This cannot be undone.')) return;
    try {
      writeUsers([]);
      setStatus('Cleared all sign-ups.');
    } catch (err) {
      setStatus('Could not clear — browser storage is unavailable.');
    }
    render();
  }

  function refreshIcons() {
    try {
      if (window.lucide && window.lucide.createIcons) window.lucide.createIcons();
    } catch (err) {
      /* ignore */
    }
  }

  /* --- events --- */

  if (unlockForm) {
    unlockForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var value = passcodeInput ? passcodeInput.value : '';
      // BACKEND-FIRST: backend owns the passcode + user list. Fall back to local demo mode offline.
      var B = (typeof window !== 'undefined' && window.VicbossBackend) || null;
      if (B) {
        setLockStatus('Checking with backend…', false);
        B.adminLogin(String(value)).then(function () {
          try { localStorage.setItem(ADMIN_FLAG_KEY, 'true'); } catch (err) {}
          setLockStatus('');
          if (unlockForm) unlockForm.reset();
          showDashboard(true);
        }).catch(function (err) {
          if (err && /backend-unreachable|Failed to fetch|timeout|NetworkError/i.test(err.message || '')) {
            unlockLocally(value); // offline: local demo passcode check
          } else {
            setLockStatus('Incorrect passcode. Please try again.', true);
          }
        });
        return;
      }
      unlockLocally(value);
    });
  }

  function unlockLocally(value) {
      if (String(value) === ADMIN_PASSCODE) {
        try {
          localStorage.setItem(ADMIN_FLAG_KEY, 'true');
        } catch (err) {
          setLockStatus('Browser storage is unavailable, so the unlock flag cannot be saved.', true);
          return;
        }
        setLockStatus('');
        if (unlockForm) unlockForm.reset();
        showDashboard(true);
      } else {
        setLockStatus('Incorrect passcode. Please try again.', true);
      }
  }

  if (searchInput) searchInput.addEventListener('input', render);
  if (sortSelect) sortSelect.addEventListener('change', render);

  var exportBtn = document.querySelector('#export-csv');
  if (exportBtn) exportBtn.addEventListener('click', exportCSV);

  var clearBtn = document.querySelector('#clear-all');
  if (clearBtn) clearBtn.addEventListener('click', clearAll);

  var refreshBtn = document.querySelector('#refresh-data');
  if (refreshBtn) refreshBtn.addEventListener('click', function () {
    render();
    setStatus('Refreshed from localStorage.');
  });

  var lockBtn = document.querySelector('#lock-dashboard');
  if (lockBtn) lockBtn.addEventListener('click', function () {
    try {
      localStorage.removeItem(ADMIN_FLAG_KEY);
    } catch (err) {
      /* ignore */
    }
    showDashboard(false);
  });

  var logoutBtn = document.querySelector('#admin-logout');
  if (logoutBtn) logoutBtn.addEventListener('click', function () {
    try {
      if (window.VicbossAuth && window.VicbossAuth.logout) {
        window.VicbossAuth.logout('sign-in.html');
        return;
      }
    } catch (err) {
      /* fall through */
    }
    try {
      localStorage.removeItem('vicboss-access');
      sessionStorage.removeItem('vicboss-access');
      localStorage.removeItem('vicboss-current-user');
    } catch (err) {
      /* ignore */
    }
    window.location.href = './sign-in.html';
  });

  // Initial state.
  showDashboard(isUnlocked());
})();
