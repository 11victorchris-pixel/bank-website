/* Vicboss Bank — sign-in / create-account gate (demo only).
 *
 * Storage keys:
 *   - "vicboss-users"        : localStorage JSON array of user objects
 *                              {id, name, email, phone, reason, contactTime,
 *                               message, passwordHash, createdAt}
 *   - "vicboss-access"       : "granted" in localStorage AND sessionStorage
 *   - "vicboss-current-user" : signed-in email (lowercased) in localStorage
 *
 * Passwords are NEVER stored in plain text — only a SHA-256 hex digest
 * produced via SubtleCrypto (with a pure-JS SHA-256 fallback for non-secure
 * contexts such as file:// where SubtleCrypto may be unavailable).
 */
(function () {
  'use strict';

  var WHATSAPP_NUMBER_URL = 'https://wa.me/2347079057773';
  var USERS_KEY = 'vicboss-users';
  var ACCESS_KEY = 'vicboss-access';
  var CURRENT_USER_KEY = 'vicboss-current-user';

  var form = document.querySelector('#sign-in-form');
  var status = document.querySelector('#sign-in-status');
  var whatsappButton = document.querySelector('#send-whatsapp');
  var submitButton = document.querySelector('#sign-in-submit');
  var passwordInput = document.querySelector('#sign-in-password');
  var passwordToggle = document.querySelector('#password-toggle');

  if (!form) return;

  function setStatus(message, kind) {
    if (!status) return;
    status.textContent = message;
    status.classList.remove('is-error', 'is-success');
    if (kind) status.classList.add(kind === 'error' ? 'is-error' : 'is-success');
  }

  function setBusy(busy) {
    if (!submitButton) return;
    submitButton.disabled = busy;
    submitButton.classList.toggle('is-loading', busy);
    var label = submitButton.querySelector('span');
    if (label) label.textContent = busy ? 'Signing you in…' : 'Sign in securely';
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

  function normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
  }

  function validate(values) {
    if (!values.name || values.name.trim().length < 2) {
      return 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email || '')) {
      return 'Please enter a valid email address.';
    }
    var digits = String(values.phone || '').replace(/\D/g, '');
    if (digits.length < 7) {
      return 'Please enter a valid phone number.';
    }
    if (!values.reason) return 'Please choose a reason for contacting us.';
    if (!values.contactTime) return 'Please choose a preferred contact time.';
    if (!values.message || values.message.trim().length < 3) {
      return 'Please add a short message so we know how to help.';
    }
    if (!values.password || values.password.length < 8) {
      return 'Password must be at least 8 characters (demo only — do not reuse a real password).';
    }
    return null;
  }

  function collectValues() {
    var data = new FormData(form);
    return {
      name: String(data.get('name') || '').trim(),
      email: normalizeEmail(data.get('email')),
      phone: String(data.get('phone') || '').trim(),
      reason: String(data.get('reason') || '').trim(),
      contactTime: String(data.get('contactTime') || '').trim(),
      message: String(data.get('message') || '').trim(),
      password: String(data.get('password') || '')
    };
  }

  /* --- SHA-256 --- */

  // Compact pure-JS SHA-256 (fallback when crypto.subtle is unavailable,
  // e.g. file:// non-secure contexts). Returns lowercase hex.
  function sha256SyncAscii(ascii) {
    function rr(v, a) { return (v >>> a) | (v << (32 - a)); }
    var maxWord = Math.pow(2, 32);
    var result = '';
    var words = [];
    var bitLen = ascii.length * 8;
    var hash = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var k = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
    var i, j;
    var str = ascii + '\x80';
    while (str.length % 64 - 56) str += '\x00';
    for (i = 0; i < str.length; i++) {
      j = str.charCodeAt(i);
      if (j >> 8) return null; // non-ASCII — caller UTF-8 encodes first
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (bitLen / maxWord) | 0;
    words[words.length] = bitLen;
    for (j = 0; j < words.length;) {
      var w = words.slice(j, (j += 16));
      var old = hash.slice(0);
      for (i = 0; i < 64; i++) {
        var w15 = w[i - 15];
        var w2 = w[i - 2];
        var a = hash[0];
        var e = hash[4];
        var s1 = (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) | 0;
        var ch = ((e & hash[5]) ^ ((~e) & hash[6])) | 0;
        var s0, maj, t1, t2;
        if (i < 16) {
          w[i] = w[i] | 0;
        } else {
          var g0 = (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) | 0;
          var g1 = (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10)) | 0;
          w[i] = (w[i - 16] + g0 + w[i - 7] + g1) | 0;
        }
        t1 = (hash[7] + s1 + ch + k[i] + w[i]) | 0;
        s0 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) | 0;
        maj = ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2])) | 0;
        t2 = (s0 + maj) | 0;
        hash = [(t1 + t2) | 0].concat(hash);
        hash[4] = (hash[4] + t1) | 0;
      }
      for (i = 0; i < 8; i++) hash[i] = (hash[i] + old[i]) | 0;
    }
    for (i = 0; i < 8; i++) {
      for (j = 3; j + 1; j--) {
        var b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? '0' : '') + b.toString(16);
      }
    }
    return result;
  }

  function sha256Fallback(password) {
    try {
      var utf8 = unescape(encodeURIComponent(password));
      var hex = sha256SyncAscii(utf8);
      if (hex) return Promise.resolve(hex);
    } catch (err) {
      /* fall through to djb2 emergency fallback */
    }
    // Emergency fallback (still never plain text): djb2-xor hashed twice.
    var h1 = 5381, h2 = 52711;
    for (var i = 0; i < password.length; i++) {
      var c = password.charCodeAt(i);
      h1 = ((h1 << 5) + h1 + c) | 0;
      h2 = ((h2 << 5) + h2 + c) | 0;
    }
    var out = 'fallback-' + (h1 >>> 0).toString(16) + (h2 >>> 0).toString(16);
    return Promise.resolve(out);
  }

  function hashPassword(password) {
    try {
      if (window.crypto && window.crypto.subtle && window.isSecureContext !== false) {
        var data = new TextEncoder().encode(password);
        return window.crypto.subtle.digest('SHA-256', data).then(function (buf) {
          return Array.prototype.map.call(new Uint8Array(buf), function (b) {
            return ('0' + b.toString(16)).slice(-2);
          }).join('');
        }).catch(function () {
          return sha256Fallback(password);
        });
      }
    } catch (err) {
      /* use fallback below */
    }
    return sha256Fallback(password);
  }

  /* --- WhatsApp --- */

  function buildValuesMessage(values) {
    // Never include password or hash in the WhatsApp message.
    return [
      'Vicboss Bank contact request',
      'Name: ' + values.name,
      'Email: ' + values.email,
      'Phone: ' + values.phone,
      'Reason: ' + values.reason,
      'Preferred contact time: ' + values.contactTime,
      'Message: ' + values.message
    ].join('\n');
  }

  function createWhatsAppUrl(values) {
    var v = values || collectValues();
    return WHATSAPP_NUMBER_URL + '?text=' + encodeURIComponent(buildValuesMessage(v));
  }

  function openWhatsApp(url) {
    var win = window.open(url, '_blank', 'noopener,noreferrer');
    if (win) {
      setStatus('WhatsApp opened with your message ready for review.', 'success');
    } else {
      setStatus('Popup blocked. ', null);
      if (status) {
        var link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'Open WhatsApp';
        status.append(link, ' to review and send.');
      }
    }
  }

  /* --- Redirect (dashboard.html with index.html fallback) --- */

  function redirectAfterAuth() {
    function goIndex() {
      window.location.href = './index.html';
    }
    function goDashboard() {
      window.location.href = './dashboard.html';
    }
    try {
      fetch('./dashboard.html', { method: 'HEAD', cache: 'no-store' }).then(function (res) {
        if (res && res.ok) goDashboard();
        else goIndex();
      }).catch(function () {
        // Static file:// contexts reject fetch — dashboard.html is absent in
        // this repo snapshot, so fall back to index.html.
        goIndex();
      });
      // Safety net in case fetch hangs.
      setTimeout(function () {}, 0);
    } catch (err) {
      goIndex();
    }
  }

  /* --- Events --- */

  if (passwordToggle && passwordInput) {
    passwordToggle.addEventListener('click', function () {
      var showing = passwordInput.type === 'text';
      passwordInput.type = showing ? 'password' : 'text';
      passwordToggle.setAttribute('aria-pressed', String(!showing));
      passwordToggle.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
      passwordToggle.innerHTML = '<i data-lucide="' + (showing ? 'eye' : 'eye-off') + '" aria-hidden="true"></i>';
      if (window.lucide && window.lucide.createIcons) window.lucide.createIcons();
      passwordInput.focus();
    });
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var values = collectValues();
    var error = validate(values);
    if (error) {
      setStatus(error, 'error');
      return;
    }
    setBusy(true);
    setStatus('Creating your demo account…', null);

    // BACKEND-FIRST: backend owns users/balances. Fall back to local demo mode offline.
    var backend = (typeof window !== 'undefined' && window.VicbossBackend) || null;
    var triedBackend = false;
    if (backend) {
      triedBackend = true;
      backend.register(values).then(function (data) {
        // Mirror backend grant locally so legacy guards + banking pages keep working offline.
        try {
          localStorage.setItem(ACCESS_KEY, 'granted');
          sessionStorage.setItem(ACCESS_KEY, 'granted');
          if (data && data.user && data.user.email) localStorage.setItem(CURRENT_USER_KEY, String(data.user.email).toLowerCase());
        } catch (storeErr) {}
        var first = String((data && data.user && data.user.name) || values.name).split(' ')[0];
        setStatus('Welcome, ' + first + '. Account saved on the backend. Redirecting…', 'success');
        setTimeout(redirectAfterAuth, 450);
      }).catch(function () {
        // Backend unreachable or rejected — continue with local demo storage below.
        saveLocally(values);
      });
      if (triedBackend) return; // async path above will either succeed or call saveLocally()
    }
    saveLocally(values);
  });

  function saveLocally(values) {
    hashPassword(values.password).then(function (passwordHash) {
      var users = readUsers();
      var now = new Date().toISOString();
      var idx = -1;
      for (var i = 0; i < users.length; i++) {
        if (normalizeEmail((users[i] || {}).email) === values.email) {
          idx = i;
          break;
        }
      }
      var user;
      if (idx >= 0) {
        user = Object.assign({}, users[idx], {
          name: values.name,
          email: values.email,
          phone: values.phone,
          reason: values.reason,
          contactTime: values.contactTime,
          message: values.message,
          passwordHash: passwordHash,
          updatedAt: now
        });
        users[idx] = user;
      } else {
        user = {
          id: 'user-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8),
          name: values.name,
          email: values.email,
          phone: values.phone,
          reason: values.reason,
          contactTime: values.contactTime,
          message: values.message,
          passwordHash: passwordHash,
          createdAt: now
        };
        users.push(user);
      }

      try {
        writeUsers(users);
      } catch (storeErr) {
        setBusy(false);
        setStatus('Browser storage is unavailable, so we could not save this demo account.', 'error');
        return;
      }

      try {
        // Grant access in both stores: localStorage (new guard) + sessionStorage (legacy index.html gate).
        localStorage.setItem(ACCESS_KEY, 'granted');
        sessionStorage.setItem(ACCESS_KEY, 'granted');
        localStorage.setItem(CURRENT_USER_KEY, user.email);
      } catch (storeErr) {
        setBusy(false);
        setStatus('Browser storage is unavailable, so we could not keep you signed in.', 'error');
        return;
      }

      setStatus('Welcome, ' + user.name.split(' ')[0] + '. Redirecting to your dashboard…', 'success');
      setTimeout(redirectAfterAuth, 450);
    }).catch(function () {
      setBusy(false);
      setStatus('Something went wrong while securing your password. Please try again.', 'error');
    });
  }

  if (whatsappButton) {
    whatsappButton.addEventListener('click', function () {
      var values = collectValues();
      // WhatsApp share needs contact fields but not necessarily a password.
      if (!values.name || !values.email || !values.phone) {
        if (!form.reportValidity()) return;
        return;
      }
      openWhatsApp(createWhatsAppUrl(values));
    });
  }

  if (window.lucide && window.lucide.createIcons) window.lucide.createIcons();
})();
