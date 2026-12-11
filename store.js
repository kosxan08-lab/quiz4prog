/* Local accounts and per-profile progress for quiz4prog.
 *
 * Everything lives in this browser's localStorage. There is no server: an
 * account is a profile on this device/browser, protected by a salted
 * SHA-256 password hash. Use Profile → Export to move progress elsewhere.
 */
(function () {
  "use strict";

  const K_USERS = "quiz4prog.users.v1";
  const K_SESSION = "quiz4prog.session.v1";
  const K_DATA = (u) => "quiz4prog.data.v1." + u;
  const LEGACY_BEST = "quiz4prog.best.v1";
  const LEGACY_SOLVED = "quiz4prog.solved.v1";
  const HISTORY_CAP = 1000;

  // In-memory fallback if storage is blocked (private mode, sandbox, etc.)
  const mem = {};
  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return k in mem ? mem[k] : null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { mem[k] = v; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { delete mem[k]; } },
  };
  const readJSON = (k, dflt) => { try { return JSON.parse(ls.get(k)) || dflt; } catch (e) { return dflt; } };
  const writeJSON = (k, v) => ls.set(k, JSON.stringify(v));

  // ---------- hashing ----------
  function randomSalt() {
    const a = new Uint8Array(16);
    (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i) => (a[i] = Math.random() * 256));
    return Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  async function hash(salt, pw) {
    const text = salt + ":" + pw;
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
      return "s256:" + Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
    }
    // Fallback (non-secure contexts): FNV-1a, iterated. Weak, but never stores the password itself.
    let h = 0x811c9dc5;
    for (let r = 0; r < 2000; r++)
      for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i) + r; h = Math.imul(h, 0x01000193) >>> 0; }
    return "fnv:" + h.toString(16);
  }

  // ---------- data ----------
  const emptyData = () => ({ best: {}, solved: {}, history: [] });
  let cache = null; // { user, data }

  function users() { return readJSON(K_USERS, {}); }
  function current() {
    const u = ls.get(K_SESSION);
    const all = users();
    return u && all[u] ? Object.assign({ username: u }, all[u]) : null;
  }
  function data() {
    const me = current();
    if (!me) return emptyData();
    if (!cache || cache.user !== me.username) {
      cache = { user: me.username, data: Object.assign(emptyData(), readJSON(K_DATA(me.username), {})) };
    }
    return cache.data;
  }
  function save() { if (cache) writeJSON(K_DATA(cache.user), cache.data); }

  const USER_RE = /^[a-z0-9_.-]{3,24}$/;

  async function register(username, name, pw) {
    username = String(username || "").trim().toLowerCase();
    name = String(name || "").trim() || username;
    if (!USER_RE.test(username)) throw new Error("Το όνομα χρήστη θέλει 3–24 χαρακτήρες: πεζά λατινικά, ψηφία, _ . -");
    if (String(pw || "").length < 4) throw new Error("Ο κωδικός πρέπει να έχει τουλάχιστον 4 χαρακτήρες.");
    const all = users();
    if (all[username]) throw new Error("Υπάρχει ήδη λογαριασμός με αυτό το όνομα σε αυτόν τον browser.");
    const salt = randomSalt();
    all[username] = { name, salt, hash: await hash(salt, pw), created: Date.now() };
    writeJSON(K_USERS, all);

    // First account on this browser inherits progress saved before accounts existed.
    const d = emptyData();
    if (Object.keys(all).length === 1) {
      d.best = readJSON(LEGACY_BEST, {});
      d.solved = readJSON(LEGACY_SOLVED, {});
      ls.del(LEGACY_BEST); ls.del(LEGACY_SOLVED);
    }
    writeJSON(K_DATA(username), d);
    ls.set(K_SESSION, username);
    cache = null;
    return current();
  }

  async function login(username, pw) {
    username = String(username || "").trim().toLowerCase();
    const u = users()[username];
    if (!u || (await hash(u.salt, pw)) !== u.hash) throw new Error("Λάθος όνομα χρήστη ή κωδικός.");
    ls.set(K_SESSION, username);
    cache = null;
    return current();
  }

  function logout() { ls.del(K_SESSION); cache = null; }

  function rename(name) {
    const me = current(); if (!me) return;
    const all = users();
    all[me.username].name = String(name || "").trim() || me.username;
    writeJSON(K_USERS, all);
  }

  function deleteAccount() {
    const me = current(); if (!me) return;
    const all = users();
    delete all[me.username];
    writeJSON(K_USERS, all);
    ls.del(K_DATA(me.username));
    logout();
  }

  // ---------- progress ----------
  function recordAttempt(a) {
    const d = data();
    d.history.push(Object.assign({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ts: Date.now() }, a));
    if (d.history.length > HISTORY_CAP) d.history.splice(0, d.history.length - HISTORY_CAP);
    if (a.key && (!(a.key in d.best) || a.pct > d.best[a.key])) d.best[a.key] = a.pct;
    save();
  }
  function setSolved(code, on) {
    const d = data();
    if (on) d.solved[code] = Date.now(); else delete d.solved[code];
    save();
  }
  function clearHistory() { const d = data(); d.history = []; d.best = {}; save(); }

  function exportJSON() {
    const me = current();
    return JSON.stringify({ app: "quiz4prog", version: 1, exported: new Date().toISOString(),
      profile: { username: me.username, name: me.name, created: me.created }, data: data() }, null, 1);
  }
  function importJSON(text) {
    const obj = JSON.parse(text);
    if (!obj || obj.app !== "quiz4prog" || !obj.data) throw new Error("Δεν είναι αρχείο εξαγωγής του quiz4prog.");
    const d = data();
    const seen = new Set(d.history.map((h) => h.id));
    (obj.data.history || []).forEach((h) => { if (h && !seen.has(h.id)) d.history.push(h); });
    d.history.sort((x, y) => x.ts - y.ts);
    Object.entries(obj.data.best || {}).forEach(([k, v]) => { if (!(k in d.best) || v > d.best[k]) d.best[k] = v; });
    Object.assign(d.solved, obj.data.solved || {});
    save();
    return (obj.data.history || []).length;
  }

  window.Store = {
    users, current, data, register, login, logout, rename, deleteAccount,
    recordAttempt, setSolved, clearHistory, exportJSON, importJSON,
  };
})();
