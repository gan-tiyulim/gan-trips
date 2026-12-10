'use strict';
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const I = {
  bus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16M8 18v3M16 18v3"/><circle cx="8" cy="14.5" r=".6" fill="currentColor"/><circle cx="16" cy="14.5" r=".6" fill="currentColor"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
  kid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="6" r="3"/><path d="M8 21v-5l-2-3 3-3h6l3 3-2 3v5"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0M16 4.5a3.5 3.5 0 010 7M18 14a5.5 5.5 0 013.5 6"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 010-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 014 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 010 4h-.1a1.7 1.7 0 00-1.5 1z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm0 18.2a8.2 8.2 0 01-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1112 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 01-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 3 3 0 00-.9 2.2 5.2 5.2 0 001.1 2.7 11.8 11.8 0 004.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 001.8-1.3 2.2 2.2 0 00.2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 018 0v3"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/></svg>',
  swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 16l-4-4 4-4M3 12h14M17 8l4 4-4 4"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 1112 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 003.4 0"/></svg>',
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 3v3M16 3v3"/></svg>',
  radar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0118 0"/><path d="M7 12a5 5 0 0110 0"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><path d="M12 12l5-6"/></svg>',
  refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 10-2.3 5.7M20 4v7h-7"/></svg>',
  hist: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 103-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></svg>',
  alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17.5v.5"/></svg>',
};
const COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#8b5cf6', '#ef4444', '#14b8a6'];
const color = s => COLORS[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length];

// ---------- config lives in the link (no server) ----------
const b64e = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64d = s => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))));

// ---------- local state (falls back to memory when storage is blocked or full) ----------
const mem = {};
const store = {
  get(k) { try { const v = localStorage.getItem(k); if (v != null) return v; } catch { /* blocked */ } return k in mem ? mem[k] : null; },
  set(k, v) { mem[k] = v; try { localStorage.setItem(k, v); } catch { /* blocked or full */ } },
  del(k) { delete mem[k]; try { localStorage.removeItem(k); } catch { /* blocked */ } },
};
const LS = { get: k => { try { return JSON.parse(store.get(k)); } catch { return null; } }, set: (k, v) => v == null ? store.del(k) : store.set(k, JSON.stringify(v)) };

const NAME_MAX = 30;
const GROUPS_MAX = 30;
// a kindergarten (class) inside the daycare, with its age group
// the age is isolated left-to-right so "2–3" is not shown as "3–2" in Hebrew text
const grpLabel = (n, a) => n ? (a ? `${n} (\u2066${a}\u2069)` : n) : '';
const cleanName = n => typeof n === 'string' ? [...n.replace(/\s+/g, ' ').trim()].slice(0, NAME_MAX).join('') : '';
function cleanConfig(c) {
  if (!c || typeof c !== 'object' || Array.isArray(c)) return null;
  const gan = typeof c.gan === 'string' ? c.gan.trim() : '';
  const teachers = [...new Set((Array.isArray(c.teachers) ? c.teachers : []).map(cleanName).filter(Boolean))];
  if (!gan && !teachers.length) return null;
  const remind = Math.round(+c.remind);
  const seen = new Set(), g = (Array.isArray(c.g) ? c.g : []).map(x => ({ n: cleanName(x?.n), a: cleanName(x?.a).slice(0, 20) }))
    .filter(x => x.n && !seen.has(x.n) && seen.add(x.n)).slice(0, GROUPS_MAX);
  return { g, gan, phone: typeof c.phone === 'string' || typeof c.phone === 'number' ? String(c.phone).trim() : '', remind: remind >= 5 && remind <= 1440 ? remind : 120, teachers, ch: c.ch === 'sms' ? 'sms' : '', t: typeof c.t === 'string' && /^[A-Za-z0-9_-]{20,64}$/.test(c.t) ? c.t : '', u: +c.u || 0, p: typeof c.p === 'string' && /^[0-9a-f]{64}$/.test(c.p) ? c.p : '' };
}

// ---------- manager code: only its hash is kept (in the app for the default code, in the link once she changes it) ----------
const DEFAULT_PIN = '5110ee6cfd462304d1fc06b60f4080f23e5831ef28de5218d0ab292a36838655';
async function pinHash(code) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('gan-trips:' + code));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
const session = { get: () => { try { return sessionStorage.getItem('adm') === '1'; } catch { return !!session.m; } }, set() { session.m = 1; try { sessionStorage.setItem('adm', '1'); } catch { /* blocked */ } } };
const hashParts = () => location.hash.replace(/^#/, '').split(/[&#]/);
const hashCfg = () => (hashParts().find(x => x.startsWith('c=')) || '').slice(2);
const wantsSetup = () => hashParts().includes('setup');
const wantsDash = () => hashParts().includes('dash');
let badLink = false;
function readConfig() {
  const cached = cleanConfig(LS.get('cfg'));
  const raw = hashCfg();
  badLink = false;
  if (raw) {
    let c = null;
    try { c = cleanConfig(b64d(raw)); } catch { /* bad link */ }
    if (!c) badLink = true;
    // a link of another kindergarten always opens it; an older link of the same one (e.g. the one an installed app was saved with) must not replace newer settings
    else if (!cached || (c.t || c.gan) !== (cached.t || cached.gan) || c.u >= cached.u) {
      if (!cached || (c.t || c.gan) !== (cached.t || cached.gan) || c.u > cached.u) LS.set('sentU', c.u); // came in a link, so the teachers have it
      LS.set('cfg', c); return c;
    }
  }
  return cached;
}
let cfg = readConfig();
if (cfg && LS.get('sentU') == null) LS.set('sentU', cfg.u); // phones from before this check: assume the link was sent
const linkFor = c => location.origin + location.pathname + '#c=' + b64e(c);
function normPhone(p) {
  let d = String(p || '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('9720')) d = '972' + d.slice(4);
  if (d.startsWith('0')) d = '972' + d.slice(1);
  else if (/^5\d{8}$/.test(d)) d = '972' + d;
  return d;
}
const phoneOk = d => d.length >= 11 && d.length <= 15 && (!d.startsWith('972') || d.length === 11 || d.length === 12);

const extras = () => (LS.get('extraTeachers') || []).map(cleanName).filter(Boolean);
const teachers = () => [...new Set([...(cfg?.teachers || []), ...extras()])];
const me = () => store.get('me');
const setMe = n => n ? store.set('me', n) : store.del('me');
function getTrip() {
  const t = LS.get('trip');
  if (!t || typeof t !== 'object' || !(+t.start > 0)) return null;
  return { start: +t.start, dest: String(t.dest ?? ''), kids: Math.max(0, Math.round(+t.kids) || 0), staff: Math.max(0, Math.round(+t.staff) || 0), eta: +t.eta > 0 ? +t.eta : null, by: typeof t.by === 'string' && t.by ? t.by : me() || '', grp: cleanName(t.grp), age: cleanName(t.age).slice(0, 20) };
}
const sameDay = (a, b = Date.now()) => new Date(a).toDateString() === new Date(b).toDateString();
const hhmm = d => new Date(d).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit', hour12: false });
const when = (d, ref) => sameDay(d, ref) ? hhmm(d) : new Date(d).toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' }) + ' ' + hhmm(d);
const dur = ms => { const m = Math.max(0, Math.round(ms / 60000)); const h = Math.floor(m / 60); return h ? `${h} שע' ${m % 60} דק'` : `${m} דק'`; };
const clock = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(n => String(n).padStart(2, '0')).join(':'); };

function toast(t) { const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => el.hidden = true, 2600); }
function sendWhatsApp(text) {
  const phone = normPhone(cfg?.phone);
  if (cfg?.ch === 'sms') { location.href = 'sms:' + (phoneOk(phone) ? '+' + phone : '') + '?&body=' + encodeURIComponent(text.replace(/\*/g, '')); return; }
  location.href = (phoneOk(phone) ? `https://wa.me/${phone}` : 'https://wa.me/') + '?text=' + encodeURIComponent(text);
}
function copyText(text, okMsg) {
  const fallback = () => {
    const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
    let ok = false; try { ok = document.execCommand('copy'); } catch { /* unsupported */ }
    ta.remove(); toast(ok ? okMsg : 'לא הצלחתי להעתיק');
  };
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => toast(okMsg), fallback); else fallback();
}
// ---------- manager board: each report also goes to a free public relay (ntfy.sh), on a secret channel in the link; it keeps 12 hours ----------
const NTFY = 'https://ntfy.sh/';
const KEEP_H = 12;
const newTopic = () => 'gan' + [...crypto.getRandomValues(new Uint8Array(24))].map(b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
const tripId = t => String(t.start) + '-' + [...String(t.by || '')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36);
function report(k, t, extra = {}) {
  if (!cfg?.t) return;
  const ev = { v: 1, k, id: tripId(t), by: t.by || me() || '', dest: t.dest, kids: t.kids, staff: t.staff, start: t.start, eta: t.eta || null, r: remindAt(t), at: Date.now(), ...(t.grp ? { grp: t.grp, age: t.age || '' } : {}), ...extra };
  LS.set('outbox', [...(LS.get('outbox') || []), { tp: cfg.t, g: cfg.gan, ev }].slice(-30));
  LS.set('dbq', [...(LS.get('dbq') || []), { tp: cfg.t, ev }].slice(-30));
  flush(); fbFlush();
}
const RECHECK = 15000;
async function flush() {
  if (flush.busy) return;
  flush.busy = true;
  clearTimeout(flush.t);
  try {
    for (;;) {
      const q = (LS.get('outbox') || []).filter(x => x?.ev && Date.now() - x.ev.at < KEEP_H * 3600000);
      LS.set('outbox', q.length ? q : null);
      if (!q.length) break;
      // a send still on its way (the page left for WhatsApp a moment ago) may not be on the server yet: give it a moment, send the others meanwhile
      const ready = x => !x.tried || Date.now() - x.tried >= RECHECK;
      const item = q.find(ready);
      if (!item) { flush.t = setTimeout(flush, Math.max(...q.map(x => RECHECK - (Date.now() - x.tried))) + 200); break; }
      const { tp, ev, tried } = item;
      const same = x => x?.ev?.id === ev.id && x.ev.k === ev.k && x.ev.at === ev.at;
      if (tried) {
        const seen = await fetch(NTFY + tp + '/json?poll=1&since=' + KEEP_H + 'h', { cache: 'no-store' }).then(r => r.ok ? r.text() : null, () => null);
        if (seen == null) { flush.t = setTimeout(flush, RECHECK); break; }
        if (seen.split('\n').some(l => { try { const e = JSON.parse(JSON.parse(l).message); return e.id === ev.id && e.k === ev.k && e.at === ev.at; } catch { return false; } })) {
          LS.set('outbox', (LS.get('outbox') || []).filter(x => !same(x))); continue;
        }
      }
      LS.set('outbox', (LS.get('outbox') || []).map(x => same(x) ? { ...x, tried: Date.now() } : x));
      const ok = await fetch(NTFY + tp, { method: 'POST', body: JSON.stringify(ev), keepalive: true }).then(r => r.ok, () => false);
      if (!ok) { flush.t = setTimeout(flush, RECHECK + 200); break; }
      LS.set('outbox', (LS.get('outbox') || []).filter(x => !same(x)));
    }
  } finally { flush.busy = false; }
}
window.addEventListener('online', flush);

// ---------- database (Firebase Firestore, free plan): settings reach the teachers by themselves, trips are kept ----------
// Spoken to through its web address, no library. Without a connection, or if it refuses, everything works as before (the link and ntfy).
// The web key below is public by design: what may be read or written is decided by firestore.rules.
const FB = { key: 'AIzaSyAPYghAqkjQskLZN1Cq_Xl3cBcI6hTEPQg', project: 'gan-tiyulim-db' };
const FB_DOCS = `projects/${FB.project}/databases/(default)/documents`;
const FB_URL = (['localhost', '127.0.0.1'].includes(location.hostname) ? 'http://127.0.0.1:8085' : 'https://firestore.googleapis.com') + '/v1/' + FB_DOCS;
const fv = v => v == null ? { nullValue: null } : typeof v === 'boolean' ? { booleanValue: v }
  : typeof v === 'number' ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v })
  : typeof v === 'string' ? { stringValue: v } : Array.isArray(v) ? { arrayValue: { values: v.map(fv) } } : { mapValue: { fields: fmap(v) } };
const fmap = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => [k, fv(v)]));
const unf = v => !v || typeof v !== 'object' ? null : 'mapValue' in v ? unmap(v.mapValue.fields) : 'arrayValue' in v ? (v.arrayValue.values || []).map(unf)
  : 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? +v.doubleValue : 'stringValue' in v ? v.stringValue : 'booleanValue' in v ? !!v.booleanValue : null;
const unmap = f => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, unf(v)]));
async function fbGet(t, mask = []) {
  const r = await fetch(FB_URL + '/d/' + t + '?key=' + FB.key + mask.map(m => '&mask.fieldPaths=' + m).join(''), { cache: 'no-store' });
  if (r.status === 404) return { none: true };
  if (!r.ok) throw new Error(String(r.status));
  const d = await r.json();
  return { ...unmap(d.fields), updateTime: d.updateTime };
}
const fbCommit = writes => fetch(FB_URL + ':commit?key=' + FB.key, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ writes }), keepalive: true });
const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
// the manager's secret for the database comes from her code and the kindergarten, and stays on her phone
const fbBase = (t, code) => sha('gan-trips-db:' + t + ':' + code);
const fbKey = (base, i) => sha(base + ':' + i);
const tripPath = id => 'trips.`' + id + '`';
const fbOld = {};
// every report also goes to the database, one at a time in order; one already there, or a kindergarten not in the database, is dropped
async function fbFlush() {
  if (fbFlush.busy) return;
  fbFlush.busy = true;
  clearTimeout(fbFlush.t);
  try {
    for (;;) {
      const q = (LS.get('dbq') || []).filter(x => x?.ev && Date.now() - x.ev.at < KEEP_H * 3600000);
      LS.set('dbq', q.length ? q : null);
      if (!q.length) break;
      const { tp, ev } = q[0], name = FB_DOCS + '/d/' + tp;
      const r = await fbCommit([
        { update: { name, fields: { trips: { mapValue: { fields: { [ev.id]: fv(ev) } } } } }, updateMask: { fieldPaths: [tripPath(ev.id), ...(fbOld[tp] || []).filter(id => id !== ev.id).map(tripPath)] }, currentDocument: { exists: true } },
        { update: { name: name + '/e/' + ev.id + '-' + ev.k + '-' + ev.at, fields: fmap(ev) }, currentDocument: { exists: false } }
      ]).catch(() => null);
      if (!r || r.status >= 500 || r.status === 429) { fbFlush.t = setTimeout(fbFlush, RECHECK + 200); break; }
      if (r.ok) delete fbOld[tp];
      LS.set('dbq', (LS.get('dbq') || []).filter(x => !(x.ev.id === ev.id && x.ev.k === ev.k && x.ev.at === ev.at)));
    }
  } finally { fbFlush.busy = false; }
}
window.addEventListener('online', fbFlush);
// the manager's settings: create the kindergarten's document, or change it with the next key of her chain
// one change at a time; a change made meanwhile on another phone is read again and retried once
function fbPush(c, newBase) {
  const run = async () => { for (let n = 0; n < 2; n++) { const r = await fbPushNow(c, newBase); if (r !== 'again') return r; } return false; };
  return (fbPush.q = (fbPush.q || Promise.resolve()).then(run, run));
}
async function fbPushNow(c, newBase) {
  const base = LS.get('dbBase:' + c.t), nb = newBase || base;
  if (!c?.t || !nb) return false;
  let d; try { d = await fbGet(c.t, ['i', 'ph']); } catch { return false; }
  const name = FB_DOCS + '/d/' + c.t;
  let w;
  if (d.none) w = { update: { name, fields: fmap({ c, u: c.u, i: 0, ph: await sha(await fbKey(nb, 0)) }) }, currentDocument: { exists: false } };
  else {
    if (!base || !Number.isInteger(d.i)) return false;
    const k = await fbKey(base, d.i);
    if (await sha(k) !== d.ph) return false;
    w = { update: { name, fields: fmap({ c, u: c.u, i: d.i + 1, ph: await sha(await fbKey(nb, d.i + 1)), k }) }, updateMask: { fieldPaths: ['c', 'u', 'i', 'ph', 'k'] }, currentDocument: { updateTime: d.updateTime } };
  }
  const r = await fbCommit([w]).catch(() => null);
  if (r && (r.status === 409 || r.status === 400)) return 'again';
  if (!r?.ok) return false;
  LS.set('dbBase:' + c.t, nb);
  return true;
}
// on opening: newer settings saved by the manager replace the ones from the link
async function fbSync() {
  if (!cfg?.t || Date.now() - (fbSync.at || 0) < 60000) return;
  fbSync.at = Date.now();
  const t = cfg.t;
  let d; try { d = await fbGet(t, ['c', 'u', 'trips']); } catch { return; }
  if (cfg?.t !== t) return;
  if (d.none) { if (LS.get('dbBase:' + t) && await fbPush(cfg)) fbFlush(); return; }
  fbOld[t] = Object.entries(d.trips || {}).filter(([, e]) => !(e?.at > Date.now() - 24 * 3600000)).map(([id]) => id);
  const c = cleanConfig(d.c);
  if (!c || c.t !== t) return;
  if (c.u > cfg.u) {
    cfg = c; LS.set('cfg', c); LS.set('sentU', c.u);
    const typing = document.activeElement?.matches?.('input, textarea');
    if (['pick', 'home', 'dash'].includes(screen) && !typing) render();
  } else if (c.u === cfg.u && LS.get('dbBase:' + t)) markSent();
}

const remindAt = t => t.eta || t.start + (cfg?.remind || 120) * 60000;
function icsFile(t) {
  const f = d => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const at = Math.max(remindAt(t), Date.now() + 2 * 60000), url = linkFor(cfg);
  const e = v => String(v).replace(/[\\;,]/g, m => '\\' + m).replace(/\n/g, '\\n');
  const fold = l => { const out = []; let cur = '', n = 0; for (const ch of l) { const b = new TextEncoder().encode(ch).length; if (n + b > 73) { out.push(cur); cur = ' '; n = 1; } cur += ch; n += b; } out.push(cur); return out.join('\r\n'); };
  const txt = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//gan-trips//HE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT', `UID:trip-${t.start}@gan-trips`, `DTSTAMP:${f(Date.now())}`, `DTSTART:${f(at)}`, `DTEND:${f(at + 15 * 60000)}`,
    `SUMMARY:${e('לעדכן חזרה מהטיול – ' + t.dest)}`, `DESCRIPTION:${e('חזרתם? לסמן "חזרנו לגן" באפליקציה: ' + url)}`, `URL:${url}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${e('לעדכן חזרה מהטיול – ' + t.dest)}`, 'TRIGGER:PT0M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR'].map(fold).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([txt], { type: 'text/calendar;charset=utf-8' }));
  a.download = 'tizkoret-tiyul.ics';
  document.body.appendChild(a); a.click(); a.remove();
}
let notifTimer;
function scheduleNotif(t) {
  clearTimeout(notifTimer);
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const ms = remindAt(t) - Date.now();
  if (ms <= 0 || ms > 2 ** 31 - 1) return;
  notifTimer = setTimeout(() => {
    if (!LS.get('trip')) return;
    const body = `חזרתם מ${t.dest}? לסמן "חזרנו לגן" ולשלוח הודעה`;
    const plain = () => { try { new Notification('תזכורת: לעדכן חזרה מהטיול', { body }); } catch { /* not allowed here */ } };
    if (navigator.serviceWorker?.controller) navigator.serviceWorker.ready.then(r => r.showNotification('תזכורת: לעדכן חזרה מהטיול', { body, icon: 'icon-192.png', tag: 'trip', requireInteraction: true })).catch(plain);
    else plain();
  }, ms);
}
// ---------- late alerts: a push scheduled on the relay at the return time, cancelled when the group is back.
// Phones get them through the free ntfy app, subscribed once to the teacher's or the manager's channel ----------
const GRACE = 15 * 60000;
const nameKey = n => [...String(n || '')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36);
const alertTopic = who => cfg?.t ? cfg.t + (who ? 'g' + nameKey(who) : 'm') : null;
function queueAlerts(items) {
  if (!cfg?.t) return;
  const made = Date.now(), dels = items.filter(a => a.del).map(a => a.sid);
  const q = (LS.get('alerts') || []).filter(a => !(dels.includes(a.sid) && !a.del) && made - a.made < KEEP_H * 3600000);
  LS.set('alerts', [...q, ...items.map(a => ({ ...a, made }))].slice(-30));
  flushAlerts();
}
function scheduleAlerts(t) {
  const at = remindAt(t), id = tripId(t);
  queueAlerts([
    { tp: alertTopic(t.by), sid: 't' + id, at, title: 'עבר זמן החזרה מהטיול', message: `חזרתם מ${t.dest}? לסמן "חזרנו לגן" באפליקציה`, click: linkFor(cfg) },
    { tp: alertTopic(), sid: 'm' + id, at: at + GRACE, title: `${t.grp ? t.grp + ': ' : ''}${t.by} עוד לא חזרה מהטיול`, message: `${t.dest}, ${t.kids} ילדים. הייתה אמורה לחזור ב-${hhmm(at)}`, click: linkFor(cfg) + '&dash' },
  ]);
}
const cancelAlerts = t => queueAlerts([{ tp: alertTopic(t.by), sid: 't' + tripId(t), del: 1 }, { tp: alertTopic(), sid: 'm' + tripId(t), del: 1 }]);
const alertNow = (title, message) => queueAlerts([{ tp: alertTopic(), sid: 'n' + Date.now().toString(36), title, message, click: linkFor(cfg) + '&dash' }]);
async function flushAlerts() {
  if (flushAlerts.busy) return;
  flushAlerts.busy = true;
  clearTimeout(flushAlerts.t);
  try {
    for (let q; (q = LS.get('alerts') || []).length;) {
      const a = q[0];
      // a send still on its way (the page just left for WhatsApp) must land before it is sent again, or the relay keeps both
      if (a.tried && Date.now() - a.tried < RECHECK) { flushAlerts.t = setTimeout(flushAlerts, RECHECK - (Date.now() - a.tried) + 200); break; }
      LS.set('alerts', q.map((x, i) => i ? x : { ...x, tried: Date.now() }));
      const req = a.del ? fetch(NTFY + a.tp + '/' + a.sid, { method: 'DELETE', keepalive: true })
        : fetch(NTFY, { method: 'POST', keepalive: true, body: JSON.stringify({ topic: a.tp, sequence_id: a.sid, title: a.title, message: a.message, click: a.click, tags: ['warning'], priority: 5, ...(a.at ? { delay: String(Math.round(Math.max(a.at, Date.now() + 15000) / 1000)) } : {}) }) });
      const ok = await req.then(r => r.ok || (r.status >= 400 && r.status < 500 && r.status !== 429), () => false);
      if (!ok) { flushAlerts.t = setTimeout(flushAlerts, RECHECK); break; }
      LS.set('alerts', (LS.get('alerts') || []).filter(x => !(x.sid === a.sid && !x.del === !a.del)));
    }
  } finally { flushAlerts.busy = false; }
}
window.addEventListener('online', flushAlerts);
function alertSheet(who) {
  const tp = alertTopic(who), mine = who ? `של ${who}` : 'של המנהלת';
  const sheet = document.createElement('div');
  sheet.className = 'sheet';
  sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', 'קבלת התראות');
  sheet.innerHTML = `<div class="card"><div class="grab"></div>
    ${head(I.bell, 'התראות לטלפון', who ? 'אם עבר זמן החזרה ועוד לא סימנת "חזרנו לגן", הטלפון יצלצל' : 'הטלפון יצלצל כשקבוצה לא חזרה בזמן, או כשחזרו פחות ילדים', 'o')}
    <ol class="steps">
      <li><span>מתקינים את האפליקציה החינמית <b>ntfy</b>. פעם אחת בלבד.</span>
        <a class="btn soft" id="store" href="${isIOS ? 'https://apps.apple.com/app/ntfy/id1625396347' : 'https://play.google.com/store/apps/details?id=io.heckel.ntfy'}" target="_blank" rel="noopener">${I.plus}התקנת ntfy</a></li>
      <li><span>חוזרים לכאן ולוחצים:</span>
        ${isIOS ? `<button class="btn ok" id="sub">${I.copy}העתקת שם הערוץ</button><small class="hint">ב-ntfy לוחצים על <b>+</b>, מדביקים ולוחצים Subscribe</small>`
          : `<a class="btn ok" id="sub" href="ntfy://ntfy.sh/${tp}?display=${encodeURIComponent('טיולים ' + mine)}">${I.bell}הפעלת ההתראות</a>`}</li>
    </ol>
    <div class="center"><button class="link" id="subNo">סגירה</button></div></div>`;
  document.body.appendChild(sheet);
  const close = () => { sheet.classList.add('out'); setTimeout(() => sheet.remove(), 200); };
  sheet.onclick = e => { if (e.target === sheet) close(); };
  sheet.onkeydown = e => { if (e.key === 'Escape') close(); };
  $('#subNo').onclick = close;
  $('#sub').addEventListener('click', () => {
    LS.set('alertsOn:' + tp, true);
    const b = $('#alerts');
    if (b) { b.classList.add('on'); b.innerHTML = I.bell + 'התראות על איחור: מופעלות'; }
    if (isIOS) copyText(tp, 'הועתק. עכשיו מדביקים ב-ntfy');
  });
  $('#store').focus();
}

const placeLines = t => t.grp ? `מעון: ${cfg.gan}\nגן: ${grpLabel(t.grp, t.age)}` : `גן: ${cfg.gan}`;
const outMsg = t => `🚌 *יציאה לטיול*\n${placeLines(t)}\nגננת: ${t.by || me()}\nיעד: ${t.dest}\nילדים: ${t.kids}\nאנשי צוות: ${t.staff}\nשעת יציאה: ${when(t.start)}` + (t.eta ? `\nחזרה משוערת: ${when(t.eta, t.start)}` : '');

I.x = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
I.home = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6h-6v6H4a1 1 0 01-1-1z"/></svg>';
I.link = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a4.5 4.5 0 006.4 0l3-3a4.5 4.5 0 00-6.4-6.4l-1 1M14 10a4.5 4.5 0 00-6.4 0l-3 3a4.5 4.5 0 006.4 6.4l1-1"/></svg>';

const initial = s => esc([...String(s)][0] || '?');
const avatar = (n, cls = '') => `<span class="av ${cls}" style="--c:${color(n)}">${initial(n)}</span>`;

function scene(kind) {
  const bus = `<g class="bus"><g transform="translate(0 -4)">
      <rect x="0" y="0" width="64" height="30" rx="8" fill="#ffd166"/><rect x="0" y="20" width="64" height="5" fill="#f4a93b"/>
      <rect x="6" y="5" width="12" height="10" rx="2.5" fill="#cfe9ff"/><rect x="21" y="5" width="12" height="10" rx="2.5" fill="#cfe9ff"/><rect x="36" y="5" width="12" height="10" rx="2.5" fill="#cfe9ff"/>
      <rect x="51" y="5" width="9" height="15" rx="2.5" fill="#cfe9ff"/><circle cx="15" cy="31" r="5.5" fill="#2b2d52"/><circle cx="49" cy="31" r="5.5" fill="#2b2d52"/>
      <circle cx="15" cy="31" r="2" fill="#fff"/><circle cx="49" cy="31" r="2" fill="#fff"/></g></g>`;
  const tree = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-2" y="0" width="4" height="12" rx="2" fill="rgba(255,255,255,.55)"/><circle cx="0" cy="-4" r="10" fill="rgba(255,255,255,.45)"/></g>`;
  return `<svg class="scene" viewBox="0 0 400 130" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <circle class="sun" cx="70" cy="34" r="17" fill="#ffe29a"/><circle cx="70" cy="34" r="28" fill="#ffe29a" opacity=".25"/>
    <g class="cloud c1" fill="#fff" opacity=".7"><ellipse cx="300" cy="30" rx="22" ry="8"/><ellipse cx="288" cy="25" rx="11" ry="9"/><ellipse cx="306" cy="23" rx="9" ry="7"/></g>
    <g class="cloud c2" fill="#fff" opacity=".45"><ellipse cx="170" cy="18" rx="16" ry="6"/><ellipse cx="162" cy="14" rx="8" ry="7"/></g>
    <path d="M0 86 Q90 54 190 78 T400 66 V130 H0Z" fill="rgba(255,255,255,.16)"/>
    ${tree(118, 64, .9)}${tree(342, 56, 1.1)}${tree(360, 62, .7)}
    <path d="M0 104 Q120 82 230 100 T400 94 V130 H0Z" fill="rgba(255,255,255,.26)"/>
    ${kind === 'trip' ? '<path d="M-10 97 H410" stroke="rgba(255,255,255,.55)" stroke-width="3" stroke-dasharray="10 12" stroke-linecap="round"/>' : ''}
    ${kind === 'trip' || kind === 'home' ? `<g transform="translate(${kind === 'home' ? 230 : 0} ${kind === 'trip' ? 62 : 58})">${bus}</g>` : ''}
  </svg>`;
}

const hero = ({ theme = 'sky', kind = 'home', sub, user, body = '' }) => `
  <header class="hero ${theme} k-${kind}" id="hero">
    <div class="bar">
      <div class="logo">${I.bus}</div>
      <div class="bt"><b>${esc(cfg?.gan || 'יוצאים לטיול')}</b><span>${esc(sub || 'דיווח יציאה וחזרה מטיול')}</span></div>
      ${user ? avatar(user, 'sm') : ''}
    </div>
    <div class="htext">${body}</div>
    ${scene(kind)}
  </header>`;

const stepper = (id, val, label, step = 1) => `
  <div class="field"><label class="lbl" for="${id}">${label}</label>
    <div class="stepper"><button type="button" class="pl" data-step="${id}" data-d="${step}" aria-label="הוספה">${I.plus}</button><input id="${id}" type="number" inputmode="numeric" min="0" value="${esc(val)}" placeholder="0"><button type="button" data-step="${id}" data-d="-${step}" aria-label="הפחתה">−</button></div></div>`;
function bindSteppers() {
  app.querySelectorAll('[data-step]').forEach(b => b.onclick = () => {
    const i = $('#' + b.dataset.step); i.value = Math.max(0, (+i.value || 0) + +b.dataset.d);
    i.parentElement.classList.remove('bump'); void i.offsetWidth; i.parentElement.classList.add('bump');
  });
}
const head = (icon, title, sub, tone = 'v') => `<div class="ch"><span class="chi ${tone}">${icon}</span><div><b>${title}</b>${sub ? `<span>${sub}</span>` : ''}</div></div>`;
const inp = (icon, html) => `<label class="inp"><span class="ii">${icon}</span>${html}</label>`;

// ---------- screens ----------
let screen = null;
function route() {
  if (wantsSetup() || !cfg) return 'setup';
  if (wantsDash()) return 'dash';
  if (getTrip()) return 'trip';
  if (!me() || !teachers().includes(me())) return 'pick';
  const d = LS.get('lastDone');
  return LS.get('showDone') && d && sameDay(d.at) ? 'done' : 'home';
}
// keep the settings in the address, so "add to home screen" (iOS keeps its own storage) and reloads always carry them
function keepLink() {
  if (!cfg || hashCfg() === b64e(cfg)) return;
  try { history.replaceState(null, '', location.pathname + location.search + '#c=' + b64e(cfg) + (wantsDash() ? '&dash' : wantsSetup() ? '&setup' : '')); } catch { /* ignore */ }
}
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function iosManifest() {
  // iOS gives the home-screen app separate storage, so its start address must include the settings link
  const l = document.querySelector('link[rel=manifest]');
  if (!isIOS || !l || !cfg) return;
  const abs = u => new URL(u, location.href).href;
  const m = { name: cfg.gan || 'יוצאים לטיול', short_name: 'טיול', lang: 'he', dir: 'rtl', start_url: linkFor(cfg), scope: abs('./'), display: 'standalone', background_color: '#f5f6fb', theme_color: '#4f46e5',
    icons: [{ src: abs('icon-192.png'), sizes: '192x192', type: 'image/png' }, { src: abs('icon-512.png'), sizes: '512x512', type: 'image/png' }] };
  l.href = 'data:application/manifest+json;charset=utf-8,' + encodeURIComponent(JSON.stringify(m));
}
const quiet = (root = document) => root.querySelectorAll('svg:not([aria-hidden]),.av').forEach(x => x.setAttribute('aria-hidden', 'true'));
new MutationObserver(m => m.forEach(r => r.addedNodes.forEach(n => n.nodeType === 1 && quiet(n)))).observe(document.body, { childList: true, subtree: true });
function render(force) {
  clearInterval(render.tick); clearInterval(render.poll);
  document.querySelector('.sheet')?.remove();
  screen = force || route();
  keepLink();
  iosManifest();
  document.body.dataset.screen = screen;
  ({ setup: setupScreen, pick: pickScreen, home: homeScreen, trip: tripScreen, done: doneScreen, dash: dashScreen })[screen]();
  quiet();
  window.scrollTo(0, 0);
}

const REMIND = [[60, 'שעה'], [90, 'שעה וחצי'], [120, 'שעתיים'], [180, '3 שעות'], [240, '4 שעות']];
const dashOk = () => session.get() || LS.get('dashKey') === (cfg?.p || DEFAULT_PIN);
function lockScreen(pasteCard, target = 'setup') {
  app.innerHTML = `
    ${hero({ kind: 'setup', sub: target === 'dash' ? 'לוח מנהלת' : 'הגדרות המעון', body: `<h1>כניסת מנהלת</h1><p>${target === 'dash' ? 'הלוח' : 'ההגדרות'} פתוחים רק למי שיש לה את קוד המנהלת.</p>` })}
    <div class="body">
      ${!cfg || badLink ? pasteCard : ''}
      <section class="card">
        ${head(I.lock, 'קוד מנהלת', 'מקלידים את הקוד ולוחצים כניסה', 'v')}
        ${inp(I.lock, '<input id="pin" type="password" inputmode="numeric" autocomplete="off" maxlength="12" dir="ltr" placeholder="••••••">')}
      </section>
      <button class="btn" id="unlock">${I.lock}${target === 'dash' ? 'כניסה ללוח' : 'כניסה להגדרות'}</button>
      ${cfg ? `<div class="foot"><button class="link" id="back">חזרה לאפליקציה</button></div>` : ''}
    </div>`;
  const go = async () => {
    const v = $('#pin').value.trim();
    if (!v) return toast('מה הקוד?');
    let h = ''; try { h = await pinHash(v); } catch { return toast('הדפדפן הזה לא תומך בבדיקת הקוד'); }
    if (h !== (cfg?.p || DEFAULT_PIN)) { $('#pin').value = ''; return toast('הקוד לא נכון'); }
    if (cfg?.t) { try { LS.set('dbBase:' + cfg.t, await fbBase(cfg.t, v)); } catch { /* no database */ } }
    session.set(); LS.set('dashKey', h); render(target); fbSync.at = 0; fbSync();
  };
  $('#unlock').onclick = go;
  $('#pin').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
  if (cfg) $('#back').onclick = () => { history.replaceState(null, '', location.pathname + '#c=' + b64e(cfg)); render(); };
}
// settings changed after the last link was sent: teachers still have the old ones until they open a new link
const unsent = () => cfg && (LS.get('sentU') ?? cfg.u) < cfg.u;
const markSent = () => cfg && LS.set('sentU', cfg.u);
function shareLink(c = cfg) {
  markSent();
  location.href = 'https://wa.me/?text=' + encodeURIComponent(`אפליקציית דיווח טיולים של ${c.gan}.\nפותחים את הקישור, בוחרים את השם שלך ומוסיפים למסך הבית:\n${linkFor(c)}`);
}
const unsentCard = () => unsent() ? `<section class="gc late" id="unsent"><div class="gw">${I.alert}<b>שינית הגדרות</b><span>הגננות עדיין עם ההגדרות הישנות. שלחי להן את הקישור החדש</span></div><button class="btn wa" id="sendNew">${I.wa}שליחת הקישור החדש בוואטסאפ</button></section>` : '';
const bindUnsent = () => { if ($('#sendNew')) $('#sendNew').onclick = () => shareLink(); };
function bindPaste() {
  if (!$('#paste')) return;
  const go = () => {
    const v = $('#paste').value.trim(), m = v.match(/[#&]c=([A-Za-z0-9_-]+)/);
    let c = null; try { c = m && cleanConfig(b64d(m[1])); } catch { /* bad */ }
    if (!c) return toast('זה לא הקישור של האפליקציה, או שחסר בו חלק');
    cfg = c; LS.set('cfg', c); LS.set('sentU', c.u); badLink = false;
    history.replaceState(null, '', location.pathname + '#c=' + b64e(c)); render();
  };
  $('#pasteOk').onclick = go;
  $('#paste').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
}
// first visit with no kindergarten on the phone: a manager starts a new one, a teacher needs the link
function welcomeScreen(pasteCard) {
  app.innerHTML = `
    ${hero({ kind: 'setup', body: `<h1>ברוכים הבאים</h1><p>דיווח יציאה וחזרה מטיול. בלי הרשמה.</p>` })}
    <div class="body">
      <button class="dashlink" id="newGan"><span class="chi v">${I.home}</span><span><b>אני מנהלת: פתיחת גן חדש</b><small>ממלאים שם, גננות וקוד, ושולחים לגננות קישור</small></span><i>‹</i></button>
      ${pasteCard}
    </div>`;
  $('#newGan').onclick = () => { session.set(); render('setup'); };
  bindPaste();
}
function setupScreen() {
  const c = cfg || { gan: '', phone: '', teachers: [], remind: 120, p: '', ch: '' };
  let ch = c.ch || '';
  let list = [...new Set([...c.teachers, ...extras()])], remind = c.remind || 120, groups = [...(c.g || [])];
  const pasteCard = `<section class="card">
        ${head(I.link, badLink ? 'הקישור שנפתח לא שלם' : 'אני גננת: יש לי קישור מהמנהלת', badLink ? 'כנראה חסר בו חלק. אפשר להדביק כאן את הקישור המלא, או לבקש מהמנהלת לשלוח שוב' : 'לוחצים על הקישור שהמנהלת שלחה בוואטסאפ, או מדביקים אותו כאן', 'g')}
        <div class="addrow">${inp(I.link, '<input id="paste" dir="ltr" inputmode="url" autocomplete="off" placeholder="https://...">')}<button type="button" class="sq" id="pasteOk" aria-label="פתיחה">${I.check}</button></div>
      </section>`;
  if (!session.get()) return cfg ? lockScreen(pasteCard) : welcomeScreen(pasteCard);
  const mustPin = !c.p;
  app.innerHTML = `
    ${hero({ kind: 'setup', sub: 'הגדרות המעון', body: `<h1>${cfg ? 'עריכת הגדרות' : 'ברוכים הבאים'}</h1><p>ממלאים פעם אחת ושולחים לגננות קישור. בלי הרשמה.</p>` })}
    <div class="body">
      ${badLink ? pasteCard : ''}
      ${unsentCard()}
      ${cfg ? `<button class="dashlink" id="toDash"><span class="chi g">${I.radar}</span><span><b>לוח מנהלת: מי בטיול עכשיו</b><small>רואים מי בחוץ, בזמן אמת</small></span><i>‹</i></button>` : ''}
      <section class="card">
        ${head(I.home, 'פרטי הגן', 'השם יופיע בכל הודעה')}
        ${inp(I.bus, `<input id="gan" maxlength="60" value="${esc(c.gan)}" placeholder="למשל: מעון החצב">`)}
      </section>
      <section class="card">
        ${head(I.users, 'הגננות', 'גננת חדשה יכולה גם להוסיף את עצמה', 'p')}
        <div class="chips" id="chips"></div>
        <div class="addrow">${inp(I.plus, `<input id="teachers" placeholder="שם של גננת">`)}<button type="button" class="sq" id="tAdd" aria-label="הוספה">${I.plus}</button></div>
      </section>
      <section class="card">
        ${head(I.home, 'הגנים במעון', 'לא חובה. במעון עם כמה גנים: מוסיפים כל גן והגיל שלו, והגננת בוחרת בכל יציאה איזה גן יצא', 'o')}
        <div class="chips" id="gChips"></div>
        <div class="addrow">${inp(I.home, '<input id="gName" maxlength="40" placeholder="שם הגן, למשל: גן חצב">')}<button type="button" class="sq" id="gAdd" aria-label="הוספת גן">${I.plus}</button></div>
        ${inp(I.kid, '<input id="gAge" maxlength="20" placeholder="גיל, לא חובה. למשל: 2–3">')}
      </section>
      <section class="card">
        ${head(I.wa, 'מספר קב"ט המועצה', 'לכאן יגיעו הודעות היציאה והחזרה. אם משאירים ריק, הגננת בוחרת למי לשלוח', 'g')}
        <div class="seg" id="chSeg" style="margin-bottom:12px"><button type="button" data-ch="">וואטסאפ</button><button type="button" data-ch="sms">הודעה רגילה (SMS)</button></div>
        ${inp(I.wa, `<input id="phone" inputmode="tel" dir="ltr" value="${esc(c.phone)}" placeholder="050-1234567">`)}
      </section>
      <section class="card">
        ${head(I.bell, 'תזכורת לגננת', 'אחרי כמה זמן להזכיר לסמן "חזרנו"', 'o')}
        <div class="seg" id="seg">${REMIND.map(([m, t]) => `<button type="button" data-r="${m}">${t}</button>`).join('')}</div>
        <input id="remind" type="hidden" value="${remind}">
        <div class="hint">אם הגננת רושמת שעת חזרה משוערת, התזכורת תגיע בשעה הזו.</div>
      </section>
      <section class="card">
        ${mustPin ? head(I.lock, 'קוד מנהלת משלך', 'חובה. 4 עד 12 ספרות. רק מי שיודעת אותו נכנסת להגדרות וללוח. כדאי לרשום אותו', 'v')
    : head(I.lock, 'קוד מנהלת', 'לא חובה: קוד חדש במקום הנוכחי, 4 עד 12 ספרות', 'v')}
        ${inp(I.lock, `<input id="newPin" type="${mustPin ? 'text' : 'password'}" inputmode="numeric" autocomplete="new-password" maxlength="12" dir="ltr" placeholder="${mustPin ? 'למשל 4 ספרות שתזכרי' : 'קוד חדש'}">`)}
      </section>
      <button class="btn" id="save">${I.link}יצירת קישור לגננות</button>
      <div id="out"></div>
      ${cfg ? `<div class="foot"><button class="link" id="back">חזרה לאפליקציה</button></div>` : ''}
      ${cfg && !badLink && standalone() ? pasteCard : ''}
    </div>`;
  const drawChips = () => {
    $('#chips').innerHTML = list.length ? list.map((n, i) => `<span class="chipx" style="--c:${color(n)}">${avatar(n, 'xs')}${esc(n)}<button type="button" data-rm="${i}" aria-label="הסרה">${I.x}</button></span>`).join('') : '<span class="empty">עוד לא נוספו גננות</span>';
    app.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { const n = list.splice(+b.dataset.rm, 1)[0]; drawChips(); if (saveList()) toast(`${n} נמחקה מהרשימה`); });
  };
  const drawGroups = () => {
    $('#gChips').innerHTML = groups.length ? groups.map((g, i) => `<span class="chipx" style="--c:${color(g.n)}">${esc(grpLabel(g.n, g.a))}<button type="button" data-grm="${i}" aria-label="הסרת ${esc(g.n)}">${I.x}</button></span>`).join('') : '<span class="empty">אין חלוקה לגנים</span>';
    app.querySelectorAll('[data-grm]').forEach(b => b.onclick = () => { groups.splice(+b.dataset.grm, 1); drawGroups(); });
  };
  const addGroup = () => {
    const n = cleanName($('#gName').value), a = cleanName($('#gAge').value).slice(0, 20);
    if (!n) return false;
    const i = groups.findIndex(g => g.n === n);
    if (i >= 0) groups[i] = { n, a: a || groups[i].a }; else if (groups.length < GROUPS_MAX) groups.push({ n, a });
    $('#gName').value = ''; $('#gAge').value = ''; drawGroups(); return true;
  };
  const saveList = () => {
    if (!cfg) return false;
    cfg = { ...cfg, teachers: [...list], t: cfg.t || newTopic(), u: Date.now() };
    LS.set('cfg', cfg); LS.set('extraTeachers', []);
    return true;
  };
  const addNames = (text = $('#teachers').value) => {
    const v = text.split(/[\r\n,;]/).map(cleanName).filter(Boolean);
    v.forEach(n => { if (!list.includes(n)) list.push(n); });
    $('#teachers').value = ''; drawChips(); if (v.length) saveList(); return v.length;
  };
  const drawSeg = () => app.querySelectorAll('[data-r]').forEach(b => b.classList.toggle('on', +b.dataset.r === remind));
  drawChips(); drawSeg(); drawGroups();
  $('#gAdd').onclick = () => { if (!addGroup()) toast('מה שם הגן?'); $('#gName').focus(); };
  ['#gName', '#gAge'].forEach(id => $(id).onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); if (!addGroup()) toast('מה שם הגן?'); $('#gName').focus(); } });
  $('#tAdd').onclick = () => { addNames(); $('#teachers').focus(); };
  $('#teachers').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); addNames(); } };
  // a pasted list (one name per line) must not be glued together: an input drops the line breaks
  $('#teachers').onpaste = e => {
    const t = e.clipboardData?.getData('text');
    if (t && /[\r\n,;]/.test(t)) { e.preventDefault(); addNames($('#teachers').value + ',' + t); } else setTimeout(addNames);
  };
  const drawCh = () => app.querySelectorAll('[data-ch]').forEach(b => b.classList.toggle('on', b.dataset.ch === ch));
  app.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { ch = b.dataset.ch; drawCh(); });
  drawCh();
  app.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { remind = +b.dataset.r; $('#remind').value = remind; drawSeg(); });
  if (cfg) $('#back').onclick = () => { history.replaceState(null, '', location.pathname + '#c=' + b64e(cfg)); render(); };
  if (cfg) $('#toDash').onclick = () => openDash();
  bindPaste(); bindUnsent();
  // a second save on this screen builds on the first one (its code, its kindergarten)
  let saved = null;
  $('#save').onclick = async () => {
    addNames(); addGroup();
    const np = $('#newPin').value.trim();
    const cur = saved || c;
    if (!cur.p && !np) { $('#newPin').focus(); return toast('בחרי קוד מנהלת משלך: 4 עד 12 ספרות'); }
    if (np && !/^\d{4,12}$/.test(np)) return toast('הקוד צריך להיות 4 עד 12 ספרות');
    const nc = { gan: $('#gan').value.trim(), phone: $('#phone').value.trim(), remind, teachers: [...list], g: [...groups], ch, t: cur.t || newTopic(), u: Date.now(), p: cur.p || '' };
    if (!nc.gan) return toast('חסר שם המעון');
    if (nc.phone && !phoneOk(normPhone(nc.phone))) return toast('מספר הטלפון לא תקין');
    let nb = null;
    if (np) { try { nb = await fbBase(nc.t, np); } catch { /* no database */ } }
    if (np) { try { nc.p = await pinHash(np); } catch { return toast('הדפדפן הזה לא תומך בשינוי הקוד'); } $('#newPin').value = ''; toast('הקוד החדש נשמר'); }
    const edit = !!cfg;
    cfg = saved = nc; badLink = false; LS.set('cfg', nc); LS.set('extraTeachers', []);
    if (LS.get('sentU') == null) LS.set('sentU', 0);
    $('#unsent')?.remove();
    if (np) LS.set('dashKey', nc.p);
    try { history.replaceState(null, '', location.pathname + '#c=' + b64e(nc) + '&setup'); } catch { /* ignore */ }
    const link = linkFor(nc);
    $('#out').innerHTML = `
      <section class="card ready">
        <div class="ok-ic">${I.check}</div>
        <h3>${edit ? 'הקישור החדש מוכן' : 'הקישור מוכן'}</h3>
        ${edit ? `<div class="warn">${I.alert}<span>חשוב: עד ששולחים, הגננות ממשיכות עם ההגדרות הישנות</span></div>` : ''}
        <p class="hint">שולחים אותו לגננות, למשל בקבוצת הצוות. כל אחת פותחת, בוחרת את השם שלה ומוסיפה למסך הבית.</p>
        <div class="share" id="lnk">${esc(link)}</div>
        <div class="btns"><button class="btn wa" id="share">${I.wa}שליחה בוואטסאפ</button><button class="btn soft" id="copy">${I.copy}העתקה</button></div>
      </section>
      <section class="card">
        ${head(I.radar, 'לוח המנהלת', 'קישור אישי שלך. פותחים אותו ומוסיפים למסך הבית. לא שולחים לגננות', 'g')}
        <div class="btns"><button class="btn soft" id="dashOpen">${I.radar}פתיחת הלוח</button><button class="btn soft" id="dashCopy">${I.copy}העתקה</button></div>
      </section>
      <div class="foot"><button class="link" id="open">פתיחת האפליקציה במכשיר הזה</button></div>`;
    $('#dashOpen').onclick = () => openDash();
    $('#dashCopy').onclick = () => copyText(linkFor(nc) + '&dash', 'הקישור ללוח הועתק');
    $('#share').onclick = () => shareLink(nc);
    $('#copy').onclick = () => { markSent(); copyText(link, 'הקישור הועתק'); };
    $('#open').onclick = () => { history.replaceState(null, '', location.pathname + '#c=' + b64e(nc)); render(); };
    $('#out').scrollIntoView({ behavior: 'smooth', block: 'start' });    fbPush(nc, nb).then(ok => {
      if (!ok || cfg !== nc) return;
      fbFlush();
      if (!edit) return;
      markSent();
      const w = $('#out .warn');
      if (w) { w.className = 'warn ok'; w.id = 'synced'; w.innerHTML = `${I.check}<span>השינוי נשמר. הגננות יקבלו אותו לבד בפעם הבאה שיפתחו את האפליקציה</span>`; }
    });
  };
}

function pickScreen() {
  app.innerHTML = `
    ${hero({ kind: 'pick', body: `<h1>מי את?</h1><p>בוחרים פעם אחת, והאפליקציה זוכרת</p>` })}
    <div class="body">
      <div class="names">
        ${teachers().map((t, i) => `<button class="name" data-i="${i}" style="--c:${color(t)};animation-delay:${60 + i * 50}ms">${avatar(t, 'lg')}<b>${esc(t)}</b>${extras().includes(t) && !(cfg?.teachers || []).includes(t) ? `<span class="del" data-del="${i}" role="button" aria-label="מחיקה">${I.x}</span>` : ''}</button>`).join('')}
        <button class="name add" id="add" style="animation-delay:${60 + teachers().length * 50}ms"><span class="av lg">${I.plus}</span><b>אני חדשה</b></button>
      </div>
      <div class="foot"><button class="link" id="admin">${I.gear}ניהול (למנהלת)</button><button class="link" id="dash">${I.radar}לוח מנהלת: מי בטיול</button></div>
    </div>`;
  $('#dash').onclick = () => openDash();
  app.querySelectorAll('[data-del]').forEach(x => x.onclick = e => {
    e.stopPropagation();
    const n = teachers()[+x.dataset.del];
    if (!confirm(`למחוק את ${n} מהרשימה?`)) return;
    LS.set('extraTeachers', extras().filter(t => t !== n));
    render();
  });
  app.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { setMe(teachers()[+b.dataset.i]); render(); });
  $('#add').onclick = () => {
    const sheet = document.createElement('div');
    sheet.className = 'sheet';
    sheet.innerHTML = `<div class="card"><div class="grab"></div>
      ${head(I.plus, 'הוספת השם שלך', 'השם יישמר בטלפון הזה', 'p')}
      ${inp(I.users, `<input id="newName" maxlength="${NAME_MAX}" placeholder="השם שלך" autocomplete="given-name">`)}
      <button class="btn" id="addOk">${I.check}הוספה</button>
      <div class="center"><button class="link" id="addNo">ביטול</button></div></div>`;
    document.body.appendChild(sheet);
    $('#newName').focus();
    const close = () => { sheet.classList.add('out'); setTimeout(() => sheet.remove(), 200); };
    sheet.onclick = e => { if (e.target === sheet) close(); };
    $('#addNo').onclick = close;
    const ok = () => {
      if (!sheet.isConnected) return;
      const n = cleanName($('#newName').value);
      if (!n) return toast('מה השם שלך?');
      if (!teachers().includes(n)) LS.set('extraTeachers', [...extras(), n]);
      setMe(n); sheet.remove(); render();
    };
    $('#addOk').onclick = ok;
    $('#newName').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } };
  };
  $('#admin').onclick = () => render('setup');
}

function homeScreen() {
  const last = LS.get('last') || {};
  const h = new Date().getHours();
  const greet = h < 12 ? 'בוקר טוב' : h < 17 ? 'צהריים טובים' : 'ערב טוב';
  const gs = cfg?.g || [];
  let grp = gs.length === 1 ? gs[0].n : gs.some(g => g.n === store.get('grp')) ? store.get('grp') : '';
  app.innerHTML = `
    ${hero({ kind: 'home', user: me(), body: `<p class="pre">${greet},</p><h1>${esc(me())}</h1>` })}
    <div class="body">
      <section class="card">
        ${gs.length ? `<div class="field"><span class="lbl" id="grpL">איזה גן יוצא?</span><div class="seg quick" id="grps" role="group" aria-labelledby="grpL">${gs.map(g => `<button type="button" data-grp="${esc(g.n)}" aria-pressed="${g.n === grp}"${g.n === grp ? ' class="on"' : ''}>${esc(grpLabel(g.n, g.a))}</button>`).join('')}</div></div>` : ''}
        <div class="field"><label class="lbl" for="dest">לאן יוצאים?</label>${inp(I.pin, `<input id="dest" placeholder="למשל: הגינה הציבורית" value="${esc(last.dest || '')}">`)}
          ${dests().length ? `<div class="seg quick" id="dests">${dests().map(d => `<button type="button" data-dest="${esc(d)}"${d === last.dest ? ' class="on"' : ''}>${esc(d)}</button>`).join('')}</div>` : ''}</div>
        <div class="grid2">
          ${stepper('kids', last.kids || '', `<span class="tag p">${I.kid}</span>ילדים`)}
          ${stepper('staff', last.staff || '', `<span class="tag v">${I.users}</span>אנשי צוות`)}
        </div>
        <div class="field"><label class="lbl" for="eta">חוזרים בעוד… <small>לא חובה</small></label>
          <div class="seg quick" id="etas">${[60, 120, 180].map(m => `<button type="button" data-in="${m}">${m === 60 ? 'שעה' : m === 120 ? 'שעתיים' : '3 שעות'}</button>`).join('')}</div>
          ${inp(I.clock, '<input id="eta" type="text" inputmode="numeric" maxlength="5" dir="ltr" autocomplete="off" placeholder="או שעה מדויקת, למשל 15:30">')}</div>
      </section>
      <div class="foot">${cfg?.t ? `<button class="link bell${LS.get('alertsOn:' + alertTopic(me())) ? ' on' : ''}" id="alerts">${I.bell}${LS.get('alertsOn:' + alertTopic(me())) ? 'התראות על איחור: מופעלות' : 'התראה לטלפון אם שכחתי לסמן חזרה'}</button>` : ''}${standalone() ? '' : `<p class="inst">${I.home}${isIOS ? 'להוספה למסך הבית: ב-Safari לוחצים על כפתור השיתוף ואז "הוספה למסך הבית"' : 'להוספה למסך הבית: בתפריט הדפדפן (⋮) בוחרים "התקנה" או "הוספה למסך הבית"'}</p>`}<button class="link" id="switch">${I.swap}לא ${esc(me())}? החלפת גננת</button></div>
    </div>
    <div class="dock"><button class="btn big go" id="go"><span class="bi">${I.bus}</span>יוצאים לטיול</button></div>`;
  bindSteppers();
  $('#switch').onclick = () => { setMe(null); render(); };
  if ($('#alerts')) $('#alerts').onclick = () => alertSheet(me());
  const pick = (box, b) => { box.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); };
  app.querySelectorAll('[data-grp]').forEach(b => b.onclick = () => { grp = b.dataset.grp; pick($('#grps'), b); });
  app.querySelectorAll('[data-dest]').forEach(b => b.onclick = () => { $('#dest').value = b.dataset.dest; pick($('#dests'), b); });
  $('#dest').oninput = () => $('#dests') && pick($('#dests'), [...$('#dests').children].find(b => b.dataset.dest === $('#dest').value.trim()));
  app.querySelectorAll('[data-in]').forEach(b => b.onclick = () => {
    const d = new Date(Date.now() + +b.dataset.in * 60000); d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5, 0, 0);
    $('#eta').value = hhmm(d); pick($('#etas'), b);
  });
  $('#eta').oninput = e => {
    pick($('#etas'), null);
    let v = e.target.value.replace(/[^\d:]/g, '');
    if (!v.includes(':') && v.length > 2) v = v.length === 3 && +v[0] > 2 ? v[0] + ':' + v.slice(1) : v.slice(0, 2) + ':' + v.slice(2, 4);
    e.target.value = v.slice(0, 5);
  };
  $('#go').onclick = () => {
    if (getTrip()) return render();
    const kids = count($('#kids').value), staff = count($('#staff').value), dest = $('#dest').value.replace(/\s+/g, ' ').trim(), etaV = $('#eta').value;
    if (gs.length && !grp) return toast('איזה גן יוצא?');
    if (!dest) return toast('לאן יוצאים?');
    if (!(kids > 0)) return toast(kids === 0 ? 'כמה ילדים יוצאים?' : 'מספר הילדים צריך להיות מספר שלם');
    if (kids > MAX_COUNT) return toast('מספר הילדים גדול מדי');
    if (!(staff > 0)) return toast(staff === 0 ? 'כמה אנשי צוות?' : 'מספר אנשי הצוות צריך להיות מספר שלם');
    if (staff > MAX_COUNT) return toast('מספר אנשי הצוות גדול מדי');
    let eta = null;
    if (etaV.trim()) {
      const m = etaV.trim().match(/^([01]?\d|2[0-3]):?([0-5]\d)$/);
      if (!m) return toast('שעת החזרה צריכה להיות כמו 15:30');
      const [, hh, mm] = m; const d = new Date(); d.setHours(+hh, +mm, 0, 0);
      if (isNaN(d)) return toast('שעת החזרה לא תקינה');
      // an earlier hour is tomorrow only when it is late in the day (a trip that crosses midnight); otherwise it is a typo
      if (d <= Date.now()) { if (Date.now() - d < 12 * 3600000) return toast('שעת החזרה כבר עברה. לתקן או להשאיר ריק'); d.setDate(d.getDate() + 1); }
      eta = d.getTime();
    }
    const g = gs.find(x => x.n === grp);
    const t = { start: Date.now(), dest, kids, staff, eta, by: me(), ...(g ? { grp: g.n, age: g.a } : {}) };
    if (g) store.set('grp', g.n);
    LS.set('last', { dest, kids, staff });
    LS.set('dests', [dest, ...dests().filter(d => d !== dest)].slice(0, 4));
    LS.set('trip', t);
    LS.set('showDone', null);
    report('out', t);
    scheduleAlerts(t);
    render();
    sendWhatsApp(outMsg(t));
  };
}

const dests = () => (LS.get('dests') || []).filter(d => typeof d === 'string' && d).slice(0, 4);
const MAX_COUNT = 300;
// '' -> 0, anything that is not a whole number -> NaN
const count = v => { v = String(v).trim(); return v === '' ? 0 : /^\d+$/.test(v) ? +v : NaN; };

function tripScreen() {
  const t = getTrip();
  app.innerHTML = `
    ${hero({ theme: 'sun', kind: 'trip', user: t.by, body: `
      <span class="pill"><span class="dot"></span>${t.grp ? esc(t.grp) + ' · ' : ''}בטיול עכשיו</span>
      <h1 class="dest">${esc(t.dest)}</h1>
      <div class="stats">
        <div class="stat"><b>${t.kids}</b><span>ילדים</span></div>
        <div class="stat"><b>${when(t.start)}</b><span>יצאתם</span></div>
        <div class="stat"><b>${when(remindAt(t), t.start)}</b><span>${t.eta ? 'חוזרים' : 'תזכורת'}</span></div>
      </div>
      <p class="since">בטיול כבר <b class="timer" id="timer">${clock(Date.now() - t.start)}</b></p>
      <div id="late"></div>` })}
    <div class="body">
      <section class="card">${stepper('kidsBack', t.kids, `<span class="tag g">${I.kid}</span>כשחוזרים: כמה ילדים חזרו?`)}<p class="hint" id="miss" aria-live="polite"></p></section>
      <div class="foot">
        <button class="link" id="cal">${I.bell}תזכורת ביומן ל-${when(remindAt(t))}</button>
        <button class="link" id="resend">${I.wa}ההודעה לא נשלחה? שליחה שוב</button>
        <button class="link" id="cancel">ביטול הטיול</button>
      </div>
    </div>
    <div class="dock"><button class="btn big ok" id="back"><span class="bi">${I.check}</span><span id="backL">חזרנו לגן</span></button></div>`;
  bindSteppers();
  const backLabel = () => {
    const n = count($('#kidsBack').value), miss = n >= 0 && n < t.kids;
    $('#backL').textContent = n === t.kids ? `חזרנו לגן, כל ${t.kids} הילדים` : n >= 0 && String($('#kidsBack').value).trim() !== '' ? `חזרנו לגן עם ${n} ילדים` : 'חזרנו לגן';
    $('#back').classList.toggle('warnb', miss);
    $('#miss').textContent = miss ? `יצאו ${t.kids}. חסרים ${t.kids - n}` : '';
  };
  backLabel();
  $('#kidsBack').addEventListener('input', backLabel);
  app.querySelectorAll('[data-step="kidsBack"]').forEach(b => b.addEventListener('click', backLabel));
  const tick = () => {
    const now = Date.now();
    $('#timer').textContent = clock(now - t.start);
    const late = now > remindAt(t);
    $('#hero').classList.toggle('late', late);
    $('#late').innerHTML = late ? `<div class="warn">${I.alert}<span>${t.eta ? 'עברה שעת החזרה המשוערת' : 'הגיע הזמן לעדכן על חזרה'}. חזרתם? לסמן למטה</span></div>` : '';
  };
  tick(); render.tick = setInterval(tick, 1000);
  scheduleNotif(t);
  $('#cal').onclick = () => {
    icsFile(t); toast('פותחים את הקובץ ומאשרים הוספה ליומן');
    if ('Notification' in window && Notification.permission === 'default') Promise.resolve(Notification.requestPermission()).then(() => scheduleNotif(t)).catch(() => {});
  };
  $('#back').onclick = () => {
    if (!getTrip() || getTrip().start !== t.start) return render();
    const v = $('#kidsBack').value, back = count(v);
    if (String(v).trim() === '') return toast('כמה ילדים חזרו?');
    if (isNaN(back)) return toast('מספר הילדים צריך להיות מספר שלם');
    if (back > MAX_COUNT) return toast('מספר הילדים גדול מדי');
    const now = Date.now();
    const warn = back !== t.kids ? `\n⚠️ *שימו לב: יצאו ${t.kids} ילדים וחזרו ${back}*` : '';
    const msg = `✅ *חזרנו מהטיול*\n${placeLines(t)}\nגננת: ${me() || t.by}\nיעד: ${t.dest}\nילדים שחזרו: ${back} מתוך ${t.kids}\nשעת חזרה: ${when(now, t.start)} (משך הטיול: ${dur(now - t.start)})` + warn;
    LS.set('trip', null);
    LS.set('lastDone', { dest: t.dest, back, kids: t.kids, at: now, took: now - t.start, msg });
    LS.set('showDone', true);
    report('back', t, { back });
    cancelAlerts(t);
    if (back < t.kids) alertNow(`${t.grp ? t.grp + ': ' : ''}${t.by} חזרה עם פחות ילדים`, `יצאו ${t.kids} ילדים וחזרו ${back}. ${t.dest}`);
    render();
    sendWhatsApp(msg);
  };
  $('#resend').onclick = () => sendWhatsApp(outMsg(t));
  $('#cancel').onclick = () => { if (confirm('לבטל את הטיול בלי לשלוח הודעה?')) { report('cancel', t); cancelAlerts(t); LS.set('trip', null); render('home'); } };
}

function doneScreen() {
  const d = LS.get('lastDone') || {};
  const miss = d.kids != null && d.back !== d.kids;
  const conf = Array.from({ length: 22 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i % 7) * 0.12}s;--h:${['#ffd166', '#fff', '#ff6b9d', '#7c6cff', '#5eead4'][i % 5]};--r:${(i * 29) % 360}deg"></i>`).join('');
  app.innerHTML = `
    ${hero({ theme: miss ? 'red' : 'mint', kind: 'done', user: me(), body: `
      ${miss ? '' : `<div class="confetti">${conf}</div>`}
      <div class="big-ic">${miss ? I.alert : I.check}</div>
      <h1>${miss ? 'חזרתם – שימו לב' : 'חזרתם בשלום'}</h1>
      <p>${miss ? `יצאו ${d.kids} ילדים וחזרו ${d.back}` : (cfg?.ch === 'sms' ? 'הודעת החזרה נפתחה בהודעות' : 'הודעת החזרה נפתחה בוואטסאפ')}</p>` })}
    <div class="body">
      <section class="card sum">
        <div><span>יעד</span><b>${esc(d.dest || '')}</b></div>
        <div><span>ילדים</span><b>${d.back ?? ''}${d.kids != null ? ` / ${d.kids}` : ''}</b></div>
        <div><span>משך</span><b>${d.took ? dur(d.took) : ''}</b></div>
      </section>
      <div class="foot"><button class="link" id="resend">${I.wa}ההודעה לא נשלחה? שליחה שוב</button></div>
    </div>
    <div class="dock"><button class="btn big go" id="new"><span class="bi">${I.bus}</span>טיול חדש</button></div>`;
  $('#new').onclick = () => { LS.set('showDone', null); render(); };
  $('#resend').onclick = () => d.msg && sendWhatsApp(d.msg);
}

function openDash() {
  history.replaceState(null, '', location.pathname + '#c=' + b64e(cfg) + '&dash');
  render();
}
const ago = ms => { const m = Math.max(0, Math.floor(ms / 60000)); const h = Math.floor(m / 60); return h ? `${h}:${String(m % 60).padStart(2, '0')} שע'` : `${m} דק'`; };
const num = v => Number.isFinite(+v) && +v >= 0 && +v <= 10000 ? Math.round(+v) : null;
const tsOk = v => Number.isFinite(+v) && +v > 1.6e12 && +v < 4e12 ? +v : null;
function boardState(lines) {
  const trips = new Map();
  for (const l of lines) {
    let m, e;
    try { m = JSON.parse(l); if (m.event !== 'message') continue; e = JSON.parse(m.message); } catch { continue; }
    if (!e || e.v !== 1 || typeof e.id !== 'string' || !['out', 'back', 'cancel'].includes(e.k)) continue;
    const ev = { k: e.k, id: e.id.slice(0, 40), by: cleanName(e.by) || 'גננת', dest: String(e.dest || '').slice(0, 80), kids: num(e.kids), staff: num(e.staff), back: num(e.back),
      grp: cleanName(e.grp), age: cleanName(e.age).slice(0, 20), start: tsOk(e.start), eta: tsOk(e.eta), r: tsOk(e.r), at: tsOk(e.at) || m.time * 1000 };
    const cur = trips.get(ev.id);
    if (!cur || (ev.k !== 'out' && cur.k === 'out') || (ev.k === cur.k && ev.at > cur.at)) trips.set(ev.id, { ...cur, ...ev, start: ev.start || cur?.start });
  }
  const all = [...trips.values()];
  return {
    out: all.filter(t => t.k === 'out').sort((a, b) => (a.start || 0) - (b.start || 0)),
    back: all.filter(t => t.k === 'back').sort((a, b) => b.at - a.at),
  };
}
function dashScreen() {
  if (!dashOk()) return lockScreen('', 'dash');
  let st = null, err = false, last = 0;
  const draw = () => {
    const now = Date.now();
    const out = st?.out || [], back = st?.back || [];
    const late = out.filter(t => t.r && now > t.r);
    const theme = !st ? 'wait' : late.length ? 'red' : out.length ? 'amber' : 'green';
    const title = !st ? 'טוען…' : late.length ? (late.length === 1 ? (late[0].grp ? `${esc(late[0].grp)} עוד לא חזרו` : `${esc(late[0].by)} עוד לא חזרה`) : `${late.length} קבוצות עוד לא חזרו`)
      : !out.length ? 'כל הקבוצות בגן' : out.length === 1 ? 'קבוצה אחת בטיול' : `${out.length} קבוצות בטיול`;
    const sub = !st ? '' : late.length ? 'עבר הזמן שבו הן היו אמורות לחזור. כדאי להתקשר' : out.length ? `${out.reduce((a, t) => a + (t.kids || 0), 0)} ילדים מחוץ לגן` : 'אין כרגע אף קבוצה מחוץ לגן';
    const card = t => {
      const isLate = t.r && now > t.r;
      return `<article class="gc ${isLate ? 'late' : ''}">
        <div class="gh">${avatar(t.grp || t.by)}<div><b>${esc(t.grp ? grpLabel(t.grp, t.age) : t.by)}</b><span>${t.grp ? esc(t.by) + ' · ' : ''}${esc(t.dest)}</span></div><em>${t.kids ?? '?'} ילדים</em></div>
        <div class="gw">${isLate ? `${I.alert}<b>מאחרת ${dur(now - t.r)}</b><span>הייתה אמורה לחזור ב-${hhmm(t.r)}</span>`
          : `${I.clock}<span>יצאו ב-${hhmm(t.start || t.at)}</span>${t.r ? `<b>חוזרים ב-${hhmm(t.r)}</b>` : ''}`}</div>
      </article>`;
    };
    const row = t => {
      const bad = t.kids != null && t.back != null && t.back !== t.kids;
      return `<div class="rr ${bad ? 'bad' : ''}"><span class="rk">${bad ? I.alert : I.check}</span><div><b>${esc(t.grp ? t.grp + ' · ' + t.by : t.by)}</b><span>${bad ? `חזרו ${t.back} מתוך ${t.kids} ילדים` : `חזרו כל ${t.kids ?? ''} הילדים`}</span></div><time>${hhmm(t.at)}</time></div>`;
    };
    app.innerHTML = `<div class="db">
      <header class="dbt"><div><small>לוח מנהלת</small><b>${esc(cfg.gan || 'המעון')}</b></div>
        <span class="live ${err ? 'off' : ''}"><i></i>${err ? 'אין חיבור' : 'מתעדכן לבד'}</span>
        <button class="dbr" id="refresh" aria-label="רענון">${I.refresh}</button></header>
      ${!cfg.t ? `<section class="gc late"><div class="gw">${I.alert}<b>הלוח עוד לא מחובר</b><span>בהגדרות לוחצים "יצירת קישור לגננות" ושולחים לגננות את הקישור החדש</span></div><button class="btn soft" id="toSetup">${I.gear}להגדרות</button></section>` : ''}
      ${unsentCard()}
      <section class="bs ${theme}"><span class="bi2">${late.length ? I.alert : out.length ? I.bus : I.check}</span><h1>${title}</h1><p>${sub}</p></section>
      <div class="only">${I.hist}<span>מוצגות רק <b>${KEEP_H} השעות האחרונות</b>. אין היסטוריה.</span></div>
      ${cfg.g?.length && st ? `<h2 class="dh2">הגנים במעון</h2><section class="rl" id="grpBoard">${cfg.g.map(g => {
        const o = out.filter(t => t.grp === g.n), l = o.some(t => t.r && now > t.r), k = o.reduce((a, t) => a + (t.kids || 0), 0);
        return `<div class="rr ${l ? 'bad' : ''}"><span class="rk ${o.length && !l ? 'away' : ''}">${l ? I.alert : o.length ? I.bus : I.check}</span><div><b>${esc(grpLabel(g.n, g.a))}</b><span>${l ? 'מאחרים לחזור' : o.length ? `בטיול, ${k} ילדים` : 'בגן'}</span></div></div>`;
      }).join('')}</section>` : ''}
      ${out.length ? `<h2 class="dh2">בטיול עכשיו</h2>${out.map(card).join('')}` : ''}
      ${back.length ? `<h2 class="dh2">חזרו</h2><section class="rl">${back.map(row).join('')}</section>` : ''}
      <p class="fine">כל דיווח נמחק לבד אחרי ${KEEP_H} שעות. קבוצה שיצאה לפני יותר מ-${KEEP_H} שעות לא תופיע כאן, ואז בודקים בהודעות.</p>
      ${cfg.t ? `<button class="btn soft" id="alerts">${I.bell}${LS.get('alertsOn:' + alertTopic()) ? 'התראות על איחור: מופעלות' : 'התראות לטלפון שלי על איחורים'}</button>` : ''}
      <footer class="dbf"><span id="upd"></span><button class="link" id="leave">חזרה לאפליקציה</button></footer>
    </div>`;
    $('#refresh').onclick = () => { $('#refresh').classList.add('go'); load(); };
    $('#leave').onclick = () => { history.replaceState(null, '', location.pathname + '#c=' + b64e(cfg)); render(); };
    if ($('#toSetup')) $('#toSetup').onclick = () => render('setup');
    bindUnsent();
    if ($('#alerts')) $('#alerts').onclick = () => alertSheet();
    upd();
  };
  const upd = () => { const u = $('#upd'); if (u) u.textContent = err ? 'אין חיבור. מנסה שוב' : last ? `עודכן ב-${hhmm(last)}` : ''; };
  async function load() {
    if (!cfg.t) { st = { out: [], back: [] }; return draw(); }
    // the same reports come from ntfy and from the database: either one is enough
    const [n, d] = await Promise.all([
      fetch(NTFY + cfg.t + '/json?poll=1&since=' + KEEP_H + 'h', { cache: 'no-store' }).then(r => r.ok ? r.text() : null, () => null),
      fbGet(cfg.t, ['trips']).catch(() => null)
    ]);
    if (n == null && !d) err = true;
    else {
      const from = Date.now() - KEEP_H * 3600000;
      const db = Object.values(d?.trips || {}).filter(e => e?.at > from).sort((a, b) => a.at - b.at)
        .map(e => JSON.stringify({ event: 'message', time: Math.floor(e.at / 1000), message: JSON.stringify(e) }));
      st = boardState([...(n || '').split('\n').filter(Boolean), ...db]); err = false; last = Date.now();
    }
    if (screen === 'dash') { const y = scrollY; draw(); scrollTo(0, y); }
  }
  draw(); load();
  render.poll = setInterval(() => { if (!document.hidden) load(); }, 20000);
  render.tick = setInterval(() => { if (!document.hidden) draw(); }, 60000);
  dashScreen.load = load;
}

// a settings address copied from the manager's address bar and sent to a teacher opens the app, not the manager's lock
function stripSetup() { if (cfg && wantsSetup() && hashCfg() && !dashOk()) history.replaceState(null, '', location.pathname + '#c=' + hashCfg()); }
window.addEventListener('hashchange', () => { cfg = readConfig(); stripSetup(); if (badLink && cfg) toast('הקישור לא שלם. נשארות ההגדרות הקודמות'); render(); });
// another tab, or coming back from WhatsApp / the background: show what is really saved now
const resync = () => { if (screen === 'setup' && !wantsSetup() && cfg) return; const c = readConfig(); if (c) cfg = c; if (route() !== screen) render(); };
window.addEventListener('storage', e => { if (!e.key || ['trip', 'me', 'cfg', 'showDone', 'extraTeachers'].includes(e.key)) resync(); });
window.addEventListener('pageshow', e => { if (e.persisted) resync(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { resync(); flush(); flushAlerts(); fbFlush(); fbSync(); if (screen === 'dash') dashScreen.load?.(); } });
stripSetup();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
if (badLink && cfg) setTimeout(() => toast('הקישור לא שלם. נשארות ההגדרות הקודמות'), 300);
render();
flush();
flushAlerts();
fbFlush();
fbSync();
