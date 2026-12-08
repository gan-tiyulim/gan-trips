// End-to-end tests against the real ntfy.sh server (no mocks of the relay).
// Run: npm run test:live; RELAY=http://127.0.0.1:8591/ npm run test:live uses a local `ntfy serve` instead (needs Chrome: set CHROME=/path/to/chrome if it is not found)
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');
const { chromium, devices } = require('playwright-core');

const ROOT = path.join(__dirname, '..');
const PORT = 5100 + Math.floor(Math.random() * 800);
const BASE = `http://127.0.0.1:${PORT}/`;
const NTFY = 'https://ntfy.sh/';
// RELAY=http://127.0.0.1:8591/ runs the same tests against a self-hosted ntfy server (same software, no shared-IP quota)
const RELAY = process.env.RELAY ? process.env.RELAY.replace(/\/?$/, '/') : null;
const toRelay = u => RELAY ? u.replace(NTFY, RELAY) : u;
const relayFetch = r => r.fetch(RELAY ? { url: toRelay(r.request().url()) } : undefined);
const PIN = '916839';
const CHROME = process.env.CHROME || ['/home/ubuntu/.local/bin/google-chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => fs.existsSync(p));

let server, browser;
const errors = [];
const sleep = ms => new Promise(r => setTimeout(r, ms));

before(async () => {
  server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', ROOT], { stdio: 'ignore' });
  for (let i = 0; i < 50; i++) { try { if ((await fetch(BASE)).ok) break; } catch {} await sleep(100); }
  browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
});
after(async () => { await browser?.close(); server?.kill(); });

async function phone() {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], serviceWorkers: 'block' });
  if (RELAY) await ctx.route(u => u.hostname === 'ntfy.sh', async r => { try { await r.fulfill({ response: await relayFetch(r) }); } catch { await r.abort('connectionrefused').catch(() => {}); } });
  await ctx.route(/wa\.me|whatsapp/, r => r.fulfill({ body: 'whatsapp', contentType: 'text/html' }));
  const p = await ctx.newPage();
  p.on('dialog', d => d.accept());
  p.on('pageerror', e => errors.push(e.message));
  return p;
}
const ls = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem(k)), k);

// What the real server holds for a topic (last 12 hours).
// ntfy.sh allows a burst of 60 requests per IP, then one per 5 s. The test and its browsers share one IP,
// so the test's own requests are spaced out and retried on 429.
let lastNtfy = 0;
async function ntfy(url, opts) {
  let r;
  for (let i = 0; i < 10; i++) {
    const gap = lastNtfy + 5500 - Date.now();
    if (gap > 0) await sleep(gap);
    lastNtfy = Date.now();
    r = await fetch(toRelay(url), { cache: 'no-store', ...opts });
    if (r.status !== 429) return r;
  }
  return r;
}
async function serverLines(topic) {
  const r = await ntfy(NTFY + topic + '/json?poll=1&since=12h');
  assert.ok(r.ok, 'ntfy poll ' + r.status);
  return (await r.text()).split('\n').filter(Boolean).map(l => JSON.parse(l)).filter(m => m.event === 'message');
}
const serverEvents = async topic => (await serverLines(topic)).map(m => { try { return JSON.parse(m.message); } catch { return null; } }).filter(Boolean);
async function waitFor(fn, what, ms = 60000, step = 5000, info) {
  const end = Date.now() + ms; let v;
  while (Date.now() < end) { v = await fn(); if (v) return v; await sleep(step); }
  assert.fail('timed out waiting for ' + what + (info ? ' | ' + JSON.stringify(await info()) : ''));
}

async function newGan(names) {
  const m = await phone();
  await m.goto(BASE); await m.tap('#newGan'); await m.fill('#newPin', PIN);
  await m.fill('#gan', 'מעון בדיקה'); await m.fill('#teachers', names.join(',')); await m.tap('#tAdd');
  await m.fill('#phone', '050-1234567'); await m.tap('#save');
  await m.waitForSelector('#lnk');
  const link = (await m.textContent('#lnk')).trim();
  const topic = (await ls(m, 'cfg')).t;
  assert.match(topic, /^gan[a-z0-9]{24}$/);
  await m.context().close();
  return { link, topic };
}
async function goOut(link, name, { dest = 'גן המשחקים', kids = 10, staff = 2, eta } = {}) {
  const p = await phone();
  await p.goto(link);
  await p.locator('.name', { hasText: name }).tap();
  await p.fill('#dest', dest); await p.fill('#kids', String(kids)); await p.fill('#staff', String(staff));
  if (eta) await p.fill('#eta', eta);
  await p.tap('#go');
  await p.waitForURL(/whatsapp|wa\.me/);
  await p.goto(link);
  return p;
}
async function board(link) {
  const m = await phone();
  await m.goto(link + '&dash');
  await m.fill('#pin', PIN); await m.tap('#unlock');
  await m.waitForSelector('.db .live');
  return m;
}
const refreshUntil = (m, fn, what) => waitFor(async () => { await m.tap('#refresh'); await sleep(2500); return fn(); }, what, 75000, 6000,
  async () => ({ cards: await m.locator('.gc').count(), offline: await m.locator('.live.off').count(), text: (await m.textContent('.db')).slice(0, 300) }));

test('a trip out reaches the real server once and shows on the board', async () => {
  const { link, topic } = await newGan(['רינה', 'מיכל']);
  const t = await goOut(link, 'רינה', { dest: 'הספרייה', kids: 14, staff: 2, eta: '2359' });
  const evs = await waitFor(async () => { const e = await serverEvents(topic); return e.length ? e : null; }, 'out event');
  await sleep(1500);
  const again = await serverEvents(topic);
  assert.equal(again.length, 1, 'one event on the server');
  assert.deepEqual({ k: evs[0].k, by: evs[0].by, dest: evs[0].dest, kids: evs[0].kids, staff: evs[0].staff }, { k: 'out', by: 'רינה', dest: 'הספרייה', kids: 14, staff: 2 });
  await waitFor(async () => (await ls(t, 'outbox')) === null, 'nothing left to send');
  await sleep(16000);
  assert.equal((await serverEvents(topic)).length, 1, 'still one after the phone re-checked');
  const m = await board(link);
  await refreshUntil(m, async () => (await m.locator('.gc').count()) === 1, 'trip card');
  assert.equal((await m.textContent('.bs h1')).trim(), 'קבוצה אחת בטיול');
  assert.equal((await m.textContent('.gc .gh b')).trim(), 'רינה');
  assert.match(await m.textContent('.gc'), /הספרייה/);
  assert.match(await m.textContent('.gc .gw'), /יצאו ב-\d\d:\d\d.*חוזרים ב-\d\d:\d\d/);
  assert.equal(await m.locator('.gc.late').count(), 0);
  assert.match(await m.textContent('.only'), /רק 12 השעות האחרונות.*אין היסטוריה/);
  assert.match(await m.textContent('.fine'), /נמחק לבד אחרי 12 שעות/);
});

test('return with a missing child is flagged; the group leaves the "out" list', async () => {
  const { link, topic } = await newGan(['מיכל']);
  const t = await goOut(link, 'מיכל', { kids: 12 });
  await t.fill('#kidsBack', '11'); await t.tap('#back');
  await t.waitForURL(/whatsapp|wa\.me/);
  const evs = await waitFor(async () => { const e = await serverEvents(topic); return e.length === 2 ? e : null; }, 'out + back', 60000, 5000, async () => ({ server: (await serverEvents(topic)).map(e => e.k), outbox: await ls(t, 'outbox') }));
  // A report cut off by leaving for WhatsApp is resent later, so "back" may reach the server first; the board orders them itself.
  const byK = Object.fromEntries(evs.map(e => [e.k, e]));
  assert.deepEqual(Object.keys(byK).sort(), ['back', 'out']);
  assert.equal(byK.back.back, 11); assert.equal(byK.back.kids, 12);
  assert.equal(byK.out.id, byK.back.id, 'same trip id');
  const m = await board(link);
  await refreshUntil(m, async () => (await m.locator('.rr').count()) === 1, 'returned row');
  assert.equal(await m.locator('.gc').count(), 0);
  assert.equal((await m.textContent('.bs h1')).trim(), 'כל הקבוצות בגן');
  assert.equal(await m.locator('.rr.bad').count(), 1, 'missing child flagged');
  assert.match(await m.textContent('.rr'), /חזרו 11 מתוך 12 ילדים/);
});

test('a cancelled trip disappears from the board', async () => {
  const { link, topic } = await newGan(['אושר']);
  const t = await goOut(link, 'אושר');
  await t.tap('#cancel');
  await waitFor(async () => (await serverEvents(topic)).some(e => e.k === 'cancel'), 'cancel event');
  const m = await board(link);
  await refreshUntil(m, async () => (await m.locator('.bs.green').count()) === 1 && (await m.locator('.gc').count()) === 0, 'empty board');
  assert.match(await m.textContent('.bs h1'), /כל הקבוצות בגן/);
});

test('a late group turns the board red', async () => {
  const { link, topic } = await newGan(['דנה']);
  const now = Date.now();
  const r = await ntfy(NTFY + topic, { method: 'POST', body: JSON.stringify({ v: 1, k: 'out', id: 'late-' + now, by: 'דנה', dest: 'הפארק', kids: 16, staff: 3, start: now - 3 * 3600e3, eta: now - 40 * 60e3, r: now - 40 * 60e3, at: now - 3 * 3600e3 }) });
  assert.ok(r.ok);
  const m = await board(link);
  await refreshUntil(m, async () => (await m.locator('.gc.late').count()) === 1, 'late card');
  assert.equal(await m.locator('.bs.red').count(), 1);
  assert.match(await m.textContent('.bs h1'), /דנה עוד לא חזרה/);
  assert.match(await m.textContent('.gc.late .gw'), /מאחרת 4\d דק'/);
});

test('no connection to the relay: WhatsApp still opens, the report is sent later, exactly once', async () => {
  const { link, topic } = await newGan(['נועה']);
  const p = await phone();
  await p.context().route(/ntfy\.sh/, r => r.abort('internetdisconnected'));
  await p.goto(link);
  await p.locator('.name', { hasText: 'נועה' }).tap();
  await p.fill('#dest', 'החורשה'); await p.fill('#kids', '8'); await p.fill('#staff', '2');
  await p.tap('#go');
  await p.waitForURL(/whatsapp|wa\.me/);
  await p.goto(link);
  await sleep(1500);
  const box = await ls(p, 'outbox');
  assert.equal(box?.length, 1, 'kept on the phone');
  assert.equal((await serverEvents(topic)).length, 0, 'nothing reached the server');
  await p.context().unroute(/ntfy\.sh/);
  await p.evaluate(() => dispatchEvent(new Event('online')));
  await waitFor(async () => (await serverEvents(topic)).length === 1, 'sent after reconnect');
  await waitFor(async () => (await ls(p, 'outbox')) === null, 'outbox empty');
  await p.reload(); await sleep(2500);
  assert.equal((await serverEvents(topic)).length, 1, 'not sent twice');
});

test('server got the report but the answer was lost: the retry does not duplicate it', async () => {
  const { link, topic } = await newGan(['שירה']);
  const p = await phone();
  await p.context().route(u => u.href === NTFY + topic, async r => { if (r.request().method() === 'POST') { await relayFetch(r); return r.abort('connectionreset'); } r.fallback(); });
  await p.goto(link);
  await p.locator('.name', { hasText: 'שירה' }).tap();
  await p.fill('#dest', 'הים'); await p.fill('#kids', '9'); await p.fill('#staff', '2');
  await p.tap('#go');
  await p.waitForURL(/whatsapp|wa\.me/);
  await p.goto(link);
  await waitFor(async () => (await serverEvents(topic)).length === 1, 'event on server');
  assert.ok((await ls(p, 'outbox'))?.[0]?.tried > 0, 'phone thinks it failed');
  await p.context().unroute(u => u.href === NTFY + topic);
  await p.reload();
  await waitFor(async () => (await ls(p, 'outbox')) === null, 'outbox cleared after checking the server', 60000);
  await sleep(1500);
  assert.equal((await serverEvents(topic)).length, 1, 'still exactly one event');
});

test('the board needs the manager code on a new phone', async () => {
  const { link } = await newGan(['רינה']);
  const o = await phone();
  await o.goto(link + '&dash');
  assert.equal(await o.locator('#pin').count(), 1);
  assert.equal(await o.locator('.db').count(), 0);
  await o.fill('#pin', '111111'); await o.tap('#unlock'); await sleep(800);
  assert.equal(await o.locator('.db').count(), 0, 'wrong code stays locked');
  await o.fill('#pin', PIN); await o.tap('#unlock');
  await o.waitForSelector('.db');
  await o.reload(); await o.waitForSelector('.db');
  assert.equal(await o.locator('#pin').count(), 0, 'same phone remembers');
});

test('junk on the channel and other gans\' reports are ignored', async () => {
  const a = await newGan(['רינה']), b = await newGan(['שושנה']);
  assert.ok((await ntfy(NTFY + a.topic, { method: 'POST', body: 'hello' })).ok);
  assert.ok((await ntfy(NTFY + a.topic, { method: 'POST', body: '{"v":1,"k":"out"}' })).ok);
  assert.ok((await ntfy(NTFY + a.topic, { method: 'POST', body: '{"v":2,"k":"out","id":"x","by":"<img src=x onerror=alert(1)>"}' })).ok);
  assert.ok((await ntfy(NTFY + a.topic, { method: 'POST', body: JSON.stringify({ v: 1, k: 'out', id: 'xss', by: '<b>x</b>', dest: '<img src=x onerror="window.pwned=1">', kids: 3, staff: 1, start: Date.now(), at: Date.now() }) })).ok);
  await goOut(b.link, 'שושנה');
  await waitFor(async () => (await serverEvents(b.topic)).length === 1, 'other gan event', 150000, 5000);
  const before = errors.length;
  const m = await board(a.link);
  await refreshUntil(m, async () => (await m.locator('.gc').count()) === 1, 'only the valid event');
  assert.equal(await m.evaluate(() => window.pwned), undefined, 'no script injection');
  assert.doesNotMatch(await m.textContent('.db'), /שושנה/, 'no other gan');
  assert.equal(errors.length, before, 'no page errors');
});

test('the board updates by itself, and says so when the relay is down', async () => {
  const { link } = await newGan(['ליה']);
  const m = await board(link);
  await waitFor(async () => (await m.textContent('#upd')).includes('עודכן'), 'first load', 60000, 1000);
  assert.equal(await m.locator('.gc').count(), 0);
  await goOut(link, 'ליה');
  await waitFor(async () => (await m.locator('.gc').count()) === 1, 'auto refresh (every 20 s)', 70000, 1000);
  await m.context().route(/ntfy\.sh/, r => r.abort('internetdisconnected'));
  await m.tap('#refresh');
  await waitFor(async () => (await m.locator('.live.off').count()) === 1, 'offline badge');
  assert.match(await m.textContent('#upd'), /אין חיבור/);
  assert.equal(await m.locator('.gc').count(), 1, 'last known state kept');
});

test('late alerts: scheduled for the teacher and the manager, cancelled when the group is back; a missing child alerts now', async () => {
  const { link, topic } = await newGan(['שירה']);
  const sched = async tp => {
    const r = await ntfy(NTFY + tp + '/json?poll=1&sched=1&since=12h');
    assert.ok(r.ok, 'poll ' + r.status);
    return (await r.text()).split('\n').filter(Boolean).map(l => JSON.parse(l));
  };
  const t = await goOut(link, 'שירה', { dest: 'החורשה', kids: 9, eta: '2359' });
  const key = await t.evaluate(() => [alertTopic('שירה'), alertTopic()]);
  assert.ok(key[0].startsWith(topic) && key[1] === topic + 'm' && key[0] !== key[1]);
  const [mine, boss] = await waitFor(async () => {
    const a = (await sched(key[0])).filter(m => m.event === 'message'), b = (await sched(key[1])).filter(m => m.event === 'message');
    return a.length && b.length ? [a, b] : null;
  }, 'both alerts scheduled');
  assert.equal(mine.length, 1, JSON.stringify(mine)); assert.equal(boss.length, 1, JSON.stringify(boss));
  assert.equal(mine[0].title, 'עבר זמן החזרה מהטיול');
  assert.equal(boss[0].title, 'שירה עוד לא חזרה מהטיול');
  assert.match(boss[0].message, /החורשה, 9 ילדים/);
  assert.ok(boss[0].time - mine[0].time >= 14 * 60, 'manager is told 15 minutes after the teacher');
  assert.ok(mine[0].time > Date.now() / 1000 + 60, 'not delivered yet');
  await t.fill('#kidsBack', '8'); await t.tap('#back');
  await t.waitForURL(/whatsapp|wa\.me/);
  await t.goto(link);
  await waitFor(async () => (await ls(t, 'alerts')) === null || (await ls(t, 'alerts')).length === 0, 'alerts queue empty', 60000, 3000);
  const after = await sched(key[1]);
  const left = sid => after.filter(m => m.sequence_id === sid).pop();
  assert.equal(left(boss[0].sequence_id).event, 'message_delete', 'late alert cancelled');
  const now = after.filter(m => m.event === 'message' && m.title === 'שירה חזרה עם פחות ילדים');
  assert.equal(now.length, 1, JSON.stringify(after)); assert.match(now[0].message, /יצאו 9 ילדים וחזרו 8/);
  assert.equal((await sched(key[0])).filter(m => m.sequence_id === mine[0].sequence_id).pop().event, 'message_delete');
});

test('no page errors in any test', () => assert.deepEqual(errors, []));
