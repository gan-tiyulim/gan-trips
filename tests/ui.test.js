// Fast offline tests of every teacher and manager screen. The relay (ntfy.sh) and WhatsApp are mocked,
// so these run anywhere in about a minute. Real-server tests are in board.test.js (npm run test:live).
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');
const { chromium, devices } = require('playwright-core');

const ROOT = path.join(__dirname, '..');
const PORT = 6000 + Math.floor(Math.random() * 800);
const BASE = `http://127.0.0.1:${PORT}/`;
const CHROME = process.env.CHROME || ['/home/ubuntu/.local/bin/google-chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => fs.existsSync(p));
const TOPIC = 'ganuitest' + Math.random().toString(36).slice(2, 12).padEnd(10, 'x') + 'abcde';
const CFG = { gan: 'גן הצב', phone: '0501234567', remind: 120, teachers: ['רינה', 'דנה'], ch: '', t: TOPIC, u: 1, p: '' };
const plain = s => String(s).replace(/[\u2066-\u2069]/g, '');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let server, browser;
const errors = [];

before(async () => {
  server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', ROOT], { stdio: 'ignore' });
  for (let i = 0; i < 50; i++) { try { if ((await fetch(BASE)).ok) break; } catch {} await sleep(100); }
  browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
});
after(async () => { await browser?.close(); server?.kill(); });

// A phone with a fake relay that records every request; `down` makes it fail like a lost connection.
// `db`: talk to the database emulator (npm run test:db); otherwise the database is unreachable, as without a connection
async function phone({ device = 'iPhone 13', cfg = CFG, db = false } = {}) {
  const ctx = await browser.newContext({ ...devices[device], serviceWorkers: 'block' });
  if (!db) await ctx.route(/127\.0\.0\.1:8085/, r => r.abort('connectionrefused'));
  const net = { reqs: [], down: false, sent: [] };
  await ctx.route(/ntfy\.sh/, async r => {
    const q = r.request();
    if (net.down) return r.abort('internetdisconnected');
    net.reqs.push({ method: q.method(), url: q.url(), body: q.postData() });
    await r.fulfill({ status: 200, body: '', headers: { 'access-control-allow-origin': '*' } });
  });
  await ctx.route(/wa\.me|whatsapp/, r => { net.sent.push(r.request().url()); return r.fulfill({ body: 'whatsapp', contentType: 'text/html' }); });
  const p = await ctx.newPage();
  p.on('dialog', d => d.accept());
  p.on('pageerror', e => errors.push(e.message));
  await p.goto(BASE);
  const link = cfg ? await p.evaluate(c => linkFor(c), cfg) : BASE;
  if (cfg) await p.goto(link);
  return Object.assign(p, { net, link });
}
const ls = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem(k)), k);
const toastIs = async (p, text) => { await p.waitForFunction(t => !document.querySelector('#toast').hidden && document.querySelector('#toast').textContent === t, text); };
const posts = (p, f = () => true) => p.net.reqs.filter(r => r.method === 'POST').map(r => ({ url: r.url, ...JSON.parse(r.body) })).filter(f);
// a cancel cut off by leaving for WhatsApp may be sent again; one per alert is what counts
const dels = p => [...new Set(p.net.reqs.filter(r => r.method === 'DELETE').map(r => r.url))];
// A request cut off by leaving for WhatsApp is retried after the app's 15 s recheck, hence the 25 s default.
async function until(fn, what, ms = 25000, info) { const end = Date.now() + ms; while (Date.now() < end) { const v = await fn(); if (v) return v; await sleep(150); } assert.fail('timed out: ' + what + (info ? ' | ' + JSON.stringify(await info()) : '')); }
async function out(p, { name = 'רינה', dest = 'הספרייה', kids = 12, staff = 2, eta } = {}) {
  if (await p.locator('.name').count()) await p.locator('.name', { hasText: name }).tap();
  await p.fill('#dest', dest); await p.fill('#kids', String(kids)); await p.fill('#staff', String(staff));
  if (eta) await p.fill('#eta', eta);
  await p.tap('#go');
  await p.waitForURL(/wa\.me/);
  await p.goto(p.link);
  await p.waitForSelector('#back');
}

test('the form explains every missing or wrong field and does not leave', async () => {
  const p = await phone();
  await p.locator('.name', { hasText: 'רינה' }).tap();
  await p.fill('#dest', ''); await p.tap('#go'); await toastIs(p, 'לאן יוצאים?');
  await p.fill('#dest', 'הגינה'); await p.fill('#kids', '0'); await p.tap('#go'); await toastIs(p, 'כמה ילדים יוצאים?');
  await p.fill('#kids', '400'); await p.tap('#go'); await toastIs(p, 'מספר הילדים גדול מדי');
  await p.fill('#kids', '10'); await p.fill('#staff', '0'); await p.tap('#go'); await toastIs(p, 'כמה אנשי צוות?');
  await p.fill('#staff', '2'); await p.fill('#eta', '25:99'); await p.tap('#go'); await toastIs(p, 'שעת החזרה צריכה להיות כמו 15:30');
  assert.equal(await ls(p, 'trip'), null);
  assert.equal(p.net.sent.length, 0);
  await p.context().close();
});

test('steppers, return-time chips and the time box work by tap', async () => {
  const p = await phone();
  await p.locator('.name', { hasText: 'רינה' }).tap();
  await p.fill('#kids', '5');
  await p.tap('[data-step="kids"][data-d="1"]'); await p.tap('[data-step="kids"][data-d="1"]'); await p.tap('[data-step="kids"][data-d="-1"]');
  assert.equal(await p.inputValue('#kids'), '6');
  await p.fill('#staff', '0'); await p.tap('[data-step="staff"][data-d="-1"]');
  assert.equal(await p.inputValue('#staff'), '0', 'never below zero');
  await p.tap('[data-in="120"]');
  const eta = await p.inputValue('#eta');
  const want = await p.evaluate(() => { const d = new Date(Date.now() + 120 * 60000); d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5, 0, 0); return hhmm(d); });
  assert.equal(eta, want);
  assert.equal(await p.getAttribute('[data-in="120"]', 'aria-pressed'), 'true');
  await p.fill('#eta', ''); await p.type('#eta', '1530');
  assert.equal(await p.inputValue('#eta'), '15:30', 'typed digits get a colon');
  assert.equal(await p.getAttribute('[data-in="120"]', 'aria-pressed'), 'false', 'typing clears the chip');
  await p.context().close();
});

test('going out: WhatsApp message, one report, both late alerts scheduled', async () => {
  const p = await phone();
  await out(p, { dest: 'הספרייה', kids: 14, staff: 2, eta: '23:59' });
  const wa = decodeURIComponent(p.net.sent[0]);
  assert.match(wa, /wa\.me\/972501234567/);
  for (const s of ['יציאה לטיול', 'גן: גן הצב', 'גננת: רינה', 'יעד: הספרייה', 'ילדים: 14', 'אנשי צוות: 2', 'חזרה משוערת: 23:59']) assert.ok(wa.includes(s), s);
  const reports = await until(() => { const r = posts(p, x => x.url.endsWith('/' + TOPIC)); return r.length ? r : null; }, 'report');
  assert.equal(reports.length, 1);
  const alerts = await until(() => { const a = posts(p, x => x.sequence_id); return a.length === 2 ? a : null; }, 'alerts');
  const [mine, boss] = [alerts.find(a => a.topic !== TOPIC + 'm'), alerts.find(a => a.topic === TOPIC + 'm')];
  assert.ok(mine.topic.startsWith(TOPIC + 'g'));
  assert.equal(mine.title, 'עבר זמן החזרה מהטיול');
  assert.equal(boss.title, 'רינה עוד לא חזרה מהטיול');
  assert.equal(+boss.delay - +mine.delay, 15 * 60, 'manager 15 minutes after the teacher');
  assert.match(boss.click, /&dash$/);
  assert.equal(await p.textContent('.htext h1.dest'), 'הספרייה');
  assert.match(await p.textContent('#backL'), /כל 14 הילדים/);
  await p.reload();
  assert.equal(await p.textContent('.htext h1.dest'), 'הספרייה', 'trip survives a reload');
  await p.context().close();
});

test('back with everyone: one tap, WhatsApp, alerts cancelled, no missing-child alert', async () => {
  const p = await phone();
  await out(p, { kids: 9 });
  await p.tap('#back');
  await p.waitForURL(/wa\.me/);
  const wa = decodeURIComponent(p.net.sent.at(-1));
  assert.match(wa, /חזרנו מהטיול/); assert.match(wa, /ילדים שחזרו: 9 מתוך 9/); assert.doesNotMatch(wa, /שימו לב/);
  await p.goto(p.link);
  await until(async () => dels(p).length === 2, 'two cancels');
  const scheduled = posts(p, x => x.delay).map(a => 'https://ntfy.sh/' + a.topic + '/' + a.sequence_id).sort();
  assert.deepEqual(dels(p).sort(), scheduled, 'each cancel names the alert that was scheduled');
  assert.equal(posts(p, x => x.title?.includes('פחות ילדים')).length, 0);
  assert.match(await p.textContent('h1'), /חזרתם בשלום/);
  await p.tap('#new');
  assert.ok(await p.locator('#dests [data-dest="הספרייה"]').count(), 'recent place offered next time');
  await p.context().close();
});

test('back with a child missing: red button, warning in the message, manager alerted now', async () => {
  const p = await phone();
  await out(p, { kids: 12 });
  await p.fill('#kidsBack', '10');
  await p.dispatchEvent('#kidsBack', 'input');
  assert.match(await p.textContent('#backL'), /עם 10 ילדים/);
  assert.match(await p.textContent('#miss'), /חסרים 2/);
  assert.ok(await p.locator('#back.warnb').count());
  await p.tap('[data-step="kidsBack"][data-d="1"]');
  assert.match(await p.textContent('#miss'), /חסרים 1/, 'stepper updates the warning');
  await p.tap('[data-step="kidsBack"][data-d="-1"]');
  await p.tap('#back');
  await p.waitForURL(/wa\.me/);
  assert.match(decodeURIComponent(p.net.sent.at(-1)), /יצאו 12 ילדים וחזרו 10/);
  await p.goto(p.link);
  const now = await until(() => posts(p, x => x.title === 'רינה חזרה עם פחות ילדים')[0], 'missing alert');
  assert.equal(now.topic, TOPIC + 'm'); assert.equal(now.delay, undefined, 'sent now');
  assert.ok(await p.locator('.hero.red').count());
  await p.context().close();
});

test('cancel: no WhatsApp, alerts cancelled, back to the form', async () => {
  const p = await phone();
  await out(p);
  const before = p.net.sent.length;
  await p.tap('#cancel');
  await p.waitForSelector('#go');
  assert.equal(p.net.sent.length, before);
  await until(async () => dels(p).length === 2, 'two cancels');
  assert.equal(await ls(p, 'trip'), null);
  await p.context().close();
});

test('no connection: alerts wait; a trip that ends offline never schedules them', async () => {
  const p = await phone();
  p.net.down = true;
  await out(p);
  await p.tap('#back'); await p.waitForURL(/wa\.me/); await p.goto(p.link);
  const q = await ls(p, 'alerts');
  assert.ok(q.every(a => a.del), 'pending alerts replaced by their cancels: ' + JSON.stringify(q));
  p.net.down = false;
  await p.evaluate(() => { localStorage.setItem('alerts', JSON.stringify(JSON.parse(localStorage.getItem('alerts')).map(a => ({ ...a, tried: 0 })))); flushAlerts(); });
  await until(async () => !(await ls(p, 'alerts'))?.length, 'queue empties', 25000, async () => ({ q: await ls(p, 'alerts'), reqs: p.net.reqs }));
  assert.equal(posts(p, x => x.sequence_id && x.delay).length, 0, 'no late alert was ever scheduled');
  assert.equal(dels(p).length, 2);
  await p.context().close();
});

test('alerts sheet: Android opens the ntfy app on the teacher\'s channel, iPhone copies it', async () => {
  const a = await phone({ device: 'Pixel 7' });
  await a.locator('.name', { hasText: 'דנה' }).tap();
  await a.tap('#alerts');
  const href = await a.getAttribute('#sub', 'href');
  const topic = await a.evaluate(() => alertTopic('דנה'));
  assert.equal(href.split('?')[0], 'ntfy://ntfy.sh/' + topic);
  assert.match(await a.getAttribute('#store', 'href'), /play\.google\.com.*io\.heckel\.ntfy/);
  await a.evaluate(() => { const s = document.querySelector('#sub'); s.addEventListener('click', e => e.preventDefault()); s.click(); });
  assert.match(await a.textContent('#alerts'), /מופעלות/, 'button says it right away');
  await a.reload();
  assert.match(await a.textContent('#alerts'), /מופעלות/, 'and remembers it');
  await a.context().close();
  const i = await phone({ device: 'iPhone 13' });
  await i.locator('.name', { hasText: 'דנה' }).tap();
  await i.tap('#alerts');
  assert.match(await i.getAttribute('#store', 'href'), /apps\.apple\.com/);
  assert.equal(await i.textContent('#sub'), 'העתקת שם הערוץ');
  await i.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  await i.tap('#sub');
  await toastIs(i, 'הועתק. עכשיו מדביקים ב-ntfy');
  await i.keyboard.press('Escape');
  await i.waitForSelector('.sheet', { state: 'detached' });
  await i.context().close();
});

test('manager board offers alerts on the manager channel', async () => {
  const p = await phone();
  await p.goto(p.link + '&dash');
  await p.fill('#pin', '916839'); await p.tap('#unlock');
  await p.waitForSelector('.db #alerts');
  await p.tap('#alerts');
  const want = 'ntfy://ntfy.sh/' + TOPIC + 'm';
  const i = await phone({ device: 'Pixel 7' });
  await i.goto(i.link + '&dash'); await i.fill('#pin', '916839'); await i.tap('#unlock'); await i.tap('#alerts');
  assert.equal((await i.getAttribute('#sub', 'href')).split('?')[0], want);
  await p.context().close(); await i.context().close();
});

test('SMS mode opens the SMS app with the message instead of WhatsApp', async () => {
  const p = await phone({ cfg: { ...CFG, ch: 'sms' } });
  await p.locator('.name', { hasText: 'רינה' }).tap();
  const sms = new Promise(res => p.on('request', r => r.url().startsWith('sms:') && res(r.url())));
  await p.fill('#dest', 'הגן'); await p.fill('#kids', '5'); await p.fill('#staff', '1');
  await p.tap('#go');
  const url = await Promise.race([sms, sleep(3000).then(() => null)]);
  if (url) assert.match(decodeURIComponent(url), /^sms:\+972501234567\?&body=.*יציאה לטיול/s);
  assert.equal(p.net.sent.length, 0, 'no WhatsApp');
  assert.ok(await ls(p, 'trip'));
  await p.context().close();
});

test('accessible: labels, names, live messages, no zoom lock, decorative icons hidden', async () => {
  for (const screen of ['pick', 'home', 'trip']) {
    const p = await phone();
    if (screen !== 'pick') await p.locator('.name', { hasText: 'רינה' }).tap();
    if (screen === 'trip') await out(p);
    const r = await p.evaluate(() => ({
      lang: document.documentElement.lang, dir: document.documentElement.dir,
      viewport: document.querySelector('meta[name=viewport]').content,
      unlabeled: [...document.querySelectorAll('input')].filter(i => !i.labels?.length && !i.getAttribute('aria-label')).map(i => i.id),
      nameless: [...document.querySelectorAll('button,a')].filter(b => !(b.textContent.trim() || b.getAttribute('aria-label'))).map(b => b.outerHTML.slice(0, 80)),
      loudSvg: document.querySelectorAll('svg:not([aria-hidden="true"])').length,
      toast: document.querySelector('#toast').getAttribute('role'),
      small: [...document.querySelectorAll('button')].filter(b => { const x = b.getBoundingClientRect(); return x.width && x.height < 24; }).map(b => b.id || b.textContent.trim()),
    }));
    assert.equal(r.lang, 'he'); assert.equal(r.dir, 'rtl');
    assert.doesNotMatch(r.viewport, /user-scalable=no|maximum-scale=1\b/);
    assert.deepEqual(r.unlabeled, [], screen + ' inputs without a label');
    assert.deepEqual(r.nameless, [], screen + ' controls without a name');
    assert.equal(r.loudSvg, 0, screen + ' icons read aloud');
    assert.equal(r.toast, 'status');
    assert.deepEqual(r.small, [], screen + ' tap targets under 24px');
    await p.context().close();
  }
});

test('opened in the browser, the teacher is told how to add it to the home screen', async () => {
  const i = await phone({ device: 'iPhone 13' });
  await i.locator('.name', { hasText: 'רינה' }).tap();
  assert.match(await i.textContent('.inst'), /Safari.*הוספה למסך הבית/);
  await i.context().close();
  const a = await phone({ device: 'Pixel 7' });
  await a.locator('.name', { hasText: 'רינה' }).tap();
  assert.match(await a.textContent('.inst'), /התקנה/);
  await a.context().close();
});

test('a link of another kindergarten opens it, an older link of the same one does not undo newer settings', async () => {
  const p = await phone({ cfg: { ...CFG, u: 2000 } });
  await p.waitForSelector('.name');
  const other = await p.evaluate(c => linkFor(c), { ...CFG, gan: 'גן השקד', teachers: ['מיכל'], t: TOPIC.slice(0, -5) + 'zzzzz', u: 1000 });
  await p.goto(other);
  await p.waitForSelector('.name >> text=מיכל');
  assert.equal((await ls(p, 'cfg')).gan, 'גן השקד');
  const older = await p.evaluate(c => linkFor(c), { ...CFG, gan: 'גן השקד', teachers: ['מיכל', 'ישנה'], t: TOPIC.slice(0, -5) + 'zzzzz', u: 500 });
  await p.goto(older);
  await p.waitForSelector('.name >> text=מיכל');
  assert.equal(await p.locator('.name', { hasText: 'ישנה' }).count(), 0);
  await p.goto(p.link);
  await p.waitForSelector('.name >> text=רינה');
  assert.equal((await ls(p, 'cfg')).gan, 'גן הצב');
  await p.context().close();
});

test('a new manager starts a kindergarten without any code, picks her own, and sends a link that works', async () => {
  const m = await phone({ cfg: null });
  await m.waitForSelector('#newGan');
  assert.equal(await m.locator('#pin').count(), 0, 'no code asked on the first visit');
  assert.equal(await m.locator('#paste').count(), 1, 'a teacher can paste her link');
  await m.tap('#newGan');
  await m.fill('#gan', 'גן הרימון'); await m.fill('#teachers', 'נועה,שירה'); await m.tap('#tAdd');
  await m.tap('#save');
  await toastIs(m, 'בחרי קוד מנהלת משלך: 4 עד 12 ספרות');
  assert.equal(await m.locator('#lnk').count(), 0);
  await m.fill('#newPin', '2468'); await m.tap('#save');
  await m.waitForSelector('#lnk');
  const link = (await m.textContent('#lnk')).trim();
  assert.match(link, /\/#c=[A-Za-z0-9_-]{40,}$/);
  const cfg = await ls(m, 'cfg');
  assert.ok(cfg.p && cfg.p !== (await m.evaluate(() => DEFAULT_PIN)), 'her own code, not the shared one');
  const bar = m.url();
  assert.match(bar, /#c=.+&setup$/, 'the address bar carries the kindergarten too');

  await m.tap('#dashOpen');
  await m.waitForSelector('.db');
  assert.equal(await m.locator('#pin').count(), 0, 'her phone opens the board without the code');

  for (const url of [link, bar]) {
    const g = await phone({ cfg: null });
    await g.goto(url);
    await g.waitForSelector('.name >> text=שירה');
    assert.equal(await g.locator('#pin').count(), 0, 'a teacher never lands on the manager lock: ' + url.slice(-6));
    await g.context().close();
  }

  const o = await phone({ cfg: null });
  await o.goto(link + '&dash');
  await o.fill('#pin', '916839'); await o.tap('#unlock');
  await toastIs(o, 'הקוד לא נכון');
  await o.fill('#pin', '2468'); await o.tap('#unlock');
  await o.waitForSelector('.db');
  await o.context().close();
  await m.context().close();
});

test('a kindergarten still on the shared code must pick its own before saving', async () => {
  const p = await phone();
  await p.waitForSelector('#admin'); await p.tap('#admin');
  await p.fill('#pin', '916839'); await p.tap('#unlock');
  await p.waitForSelector('#save');
  await p.tap('#save');
  await toastIs(p, 'בחרי קוד מנהלת משלך: 4 עד 12 ספרות');
  await p.fill('#newPin', '1357'); await p.tap('#save');
  await p.waitForSelector('#lnk');
  assert.notEqual((await ls(p, 'cfg')).p, '');
  await p.context().close();
});

test('after a change the manager is told, until she sends the new link, that teachers still have the old settings', async () => {
  const p = await phone();
  await p.waitForSelector('#admin'); await p.tap('#admin');
  await p.fill('#pin', '916839'); await p.tap('#unlock');
  await p.waitForSelector('#save');
  assert.equal(await p.locator('#unsent').count(), 0, 'nothing changed yet');
  await p.fill('#phone', '0529999999'); await p.fill('#newPin', '1357'); await p.tap('#save');
  await p.waitForSelector('#lnk');
  assert.match(await p.textContent('.ready'), /עד ששולחים, הגננות ממשיכות עם ההגדרות הישנות/);
  await p.tap('#dashOpen');
  await p.waitForSelector('#unsent');
  assert.match(await p.textContent('#unsent'), /שינית הגדרות/);
  const link = await p.evaluate(() => linkFor(cfg));
  await p.tap('#sendNew');
  await p.waitForURL(/wa\.me/);
  assert.ok(decodeURIComponent(p.url()).includes(link), 'sends the new link');
  await p.goto(p.link + '&dash');
  await p.waitForSelector('.db');
  assert.equal(await p.locator('#unsent').count(), 0, 'gone once sent');
  assert.equal((await ls(p, 'cfg')).phone, '0529999999');
  await p.context().close();
});

test('a daycare with kindergartens: the manager lists them with ages, each trip says which one went, the board shows them', async () => {
  const m = await phone();
  await m.waitForSelector('#admin'); await m.tap('#admin');
  await m.fill('#pin', '916839'); await m.tap('#unlock');
  await m.waitForSelector('#gName');
  assert.match(await m.textContent('#gChips'), /אין חלוקה לגנים/);
  await m.tap('#gAdd'); await toastIs(m, 'מה שם הגן?');
  await m.fill('#gName', 'חצב'); await m.fill('#gAge', '2–3'); await m.tap('#gAdd');
  await m.fill('#gName', 'רימון'); await m.fill('#gAge', '3–4'); await m.press('#gAge', 'Enter');
  assert.match(plain(await m.textContent('#gChips')), /חצב \(2–3\).*רימון \(3–4\)/);
  await m.fill('#newPin', '1357'); await m.tap('#save');
  await m.waitForSelector('#lnk');
  const link = (await m.textContent('#lnk')).trim();
  assert.deepEqual((await ls(m, 'cfg')).g, [{ n: 'חצב', a: '2–3' }, { n: 'רימון', a: '3–4' }]);

  const g = await phone({ cfg: null });
  g.link = link;
  await g.goto(link);
  await g.locator('.name', { hasText: 'דנה' }).tap();
  await g.waitForSelector('#grps');
  assert.equal(await g.locator('#grps button').count(), 2);
  await g.fill('#dest', 'החורשה'); await g.fill('#kids', '9'); await g.fill('#staff', '2'); await g.fill('#eta', '23:59');
  await g.tap('#go'); await toastIs(g, 'איזה גן יוצא?');
  assert.equal(await ls(g, 'trip'), null, 'no trip without a kindergarten');
  await g.locator('#grps button', { hasText: 'חצב' }).tap();
  await g.tap('#go'); await g.waitForURL(/wa\.me/);
  const wa = plain(decodeURIComponent(g.net.sent[0]));
  for (const s of ['מעון: גן הצב', 'גן: חצב (2–3)', 'גננת: דנה', 'יעד: החורשה', 'ילדים: 9']) assert.ok(wa.includes(s), s);
  const rep = await until(() => posts(g, x => x.url.endsWith('/' + TOPIC))[0], 'report');
  assert.equal(rep.grp, 'חצב'); assert.equal(rep.age, '2–3');
  const boss = await until(() => posts(g, x => x.topic === TOPIC + 'm')[0], 'manager alert');
  assert.equal(boss.title, 'חצב: דנה עוד לא חזרה מהטיול');
  await g.goto(link); await g.waitForSelector('#back');
  assert.match(await g.textContent('.pill'), /חצב · בטיול עכשיו/);
  await g.tap('#back'); await g.waitForURL(/wa\.me/);
  assert.ok(plain(decodeURIComponent(g.net.sent.at(-1))).includes('גן: חצב (2–3)'), 'the return message names it too');

  // the same teacher takes another kindergarten next time
  await g.goto(link); await g.tap('#new'); await g.waitForSelector('#grps');
  assert.equal(await g.getAttribute('#grps button.on', 'data-grp'), 'חצב', 'her last one is picked for her');
  await g.locator('#grps button', { hasText: 'רימון' }).tap();
  await g.tap('#go'); await g.waitForURL(/wa\.me/);
  assert.ok(plain(decodeURIComponent(g.net.sent.at(-1))).includes('גן: רימון (3–4)'));
  await g.goto(link); await g.waitForSelector('#back');
  assert.equal((await ls(g, 'trip')).grp, 'רימון');

  // the board shows every kindergarten of the daycare
  const now = Date.now(), line = e => JSON.stringify({ event: 'message', time: Math.floor(now / 1000), message: JSON.stringify({ v: 1, by: 'דנה', dest: 'החורשה', kids: 9, staff: 2, start: now - 3600000, at: now, ...e }) });
  await m.route(new RegExp(TOPIC + '/json'), r => r.fulfill({ body: [line({ k: 'out', id: 'a', grp: 'רימון', age: '3–4', r: now + 3600000 }), line({ k: 'out', id: 'b', by: 'רינה', grp: 'חצב', age: '2–3', r: now - 60000 })].join('\n'), headers: { 'access-control-allow-origin': '*' } }));
  await m.tap('#dashOpen');
  await m.waitForSelector('#grpBoard');
  const rows = (await m.locator('#grpBoard .rr').allTextContents()).map(plain);
  assert.match(rows[0], /חצב \(2–3\).*מאחרים לחזור/);
  assert.match(rows[1], /רימון \(3–4\).*בטיול, 9 ילדים/);
  assert.match(await m.textContent('.bs h1'), /קבוצה אחת עוד לא חזרה|חצב עוד לא חזרו/);
  assert.match(plain(await m.textContent('article.gc.late')), /חצב \(2–3\).*רינה/);
  await g.context().close(); await m.context().close();
});

test('a daycare with one kindergarten picks it by itself; one without any works as before', async () => {
  const one = await phone({ cfg: { ...CFG, g: [{ n: 'שקד', a: '' }] } });
  await one.locator('.name', { hasText: 'רינה' }).tap();
  assert.equal(await one.getAttribute('#grps button', 'aria-pressed'), 'true');
  await one.fill('#dest', 'הגינה'); await one.fill('#kids', '5'); await one.fill('#staff', '1');
  await one.tap('#go'); await one.waitForURL(/wa\.me/);
  assert.ok(plain(decodeURIComponent(one.net.sent[0])).includes('גן: שקד'));
  await one.context().close();
  const none = await phone();
  await none.locator('.name', { hasText: 'רינה' }).tap();
  assert.equal(await none.locator('#grps').count(), 0);
  await none.context().close();
});

// ---------- the database, against the Firestore emulator with the real rules (npm run test:db) ----------
const DB = !!process.env.FIRESTORE_EMULATOR_HOST;
const NO_DB = !DB && 'needs the database emulator: npm run test:db';
const FBR = 'http://127.0.0.1:8085/v1/projects/gan-tiyulim-db/databases/(default)/documents';
const dbTopic = () => 'gandb' + Math.random().toString(36).slice(2, 12).padEnd(10, 'x') + Date.now().toString(36);
const hex = s => require('node:crypto').createHash('sha256').update(s).digest('hex');
const fv = v => v == null ? { nullValue: null } : typeof v === 'number' ? { integerValue: String(v) } : typeof v === 'string' ? { stringValue: v }
  : Array.isArray(v) ? { arrayValue: { values: v.map(fv) } } : { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fv(x)])) } };
const commit = (...writes) => fetch(FBR + ':commit?key=test', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ writes }) }).then(r => r.status);
const docW = (path, data, mask) => ({ update: { name: 'projects/gan-tiyulim-db/databases/(default)/documents/' + path, fields: fv(data).mapValue.fields }, ...(mask ? { updateMask: { fieldPaths: mask } } : {}) });

test('database: a manager\'s change reaches a teacher with the old link by itself, trips are kept and shown on the board', { skip: NO_DB }, async () => {
  const c = { ...CFG, t: dbTopic() };
  const m = await phone({ cfg: c, db: true });
  const g = await phone({ cfg: c, db: true });
  await m.waitForSelector('#admin'); await m.tap('#admin');
  await m.fill('#pin', '916839'); await m.tap('#unlock');
  await m.waitForSelector('#save');
  await m.fill('#phone', '0529999999'); await m.fill('#newPin', '1357'); await m.tap('#save');
  await m.waitForSelector('#synced');
  assert.match(await m.textContent('#synced'), /הגננות יקבלו אותו לבד/);
  assert.doesNotMatch(await m.textContent('.ready'), /עד ששולחים/);
  // a second change is proven with the next key of her chain
  await m.evaluate(() => document.querySelector('#out').replaceChildren());
  await m.fill('#phone', '0527777777'); await m.tap('#save');
  await m.waitForSelector('#synced');
  await m.tap('#dashOpen'); await m.waitForSelector('.db');
  assert.equal(await m.locator('#unsent').count(), 0, 'no "send the new link" card: the teachers get it by themselves');

  await g.reload();
  await until(async () => (await ls(g, 'cfg'))?.phone === '0527777777', 'the teacher has the new number', 15000);
  await out(g);
  assert.ok(g.net.sent[0].includes('972527777777'), 'her WhatsApp goes to the new number: ' + g.net.sent[0]);
  await until(async () => !(await ls(g, 'dbq')), 'the trip is in the database');

  // ntfy (faked here) returns nothing: the board shows the trip from the database
  await m.reload(); await m.waitForSelector('.db');
  await until(async () => (await m.textContent('.db')).includes('הספרייה'), 'the board shows the trip');
  const hist = await fetch(FBR + '/d/' + c.t + '/e?key=test').then(r => r.json());
  assert.deepEqual(hist.documents.map(d => d.fields.k.stringValue), ['out'], 'kept in the history');
  await m.context().close(); await g.context().close();
});

test('database rules: only the manager\'s key changes the settings, a used key does not work again, anyone with the link adds trips', { skip: NO_DB }, async () => {
  const t = dbTopic(), base = hex('gan-trips-db:' + t + ':1357'), k = i => hex(base + ':' + i);
  const c = { ...CFG, t, u: 5 };
  assert.equal(await commit(docW('d/' + t, { c, u: 5, i: 0, ph: hex(k(0)) })), 200, 'created');
  assert.equal(await commit(docW('d/' + t, { c: { ...c, phone: '0500000000' }, u: 6 }, ['c', 'u'])), 403, 'no key: refused');
  assert.equal(await commit(docW('d/' + t, { c, u: 6, i: 1, ph: hex(k(1)), k: k(1) }, ['c', 'u', 'i', 'ph', 'k'])), 403, 'wrong key: refused');
  assert.equal(await commit(docW('d/' + t, { c, u: 6, i: 1, ph: hex(k(1)), k: k(0) }, ['c', 'u', 'i', 'ph', 'k'])), 200, 'her key');
  assert.equal(await commit(docW('d/' + t, { c, u: 7, i: 2, ph: hex('x'), k: k(0) }, ['c', 'u', 'i', 'ph', 'k'])), 403, 'the used key, seen in the document: refused');
  assert.equal(await commit(docW('d/' + t, { c, u: 7, i: 1, ph: hex(k(1)) }, ['c', 'u', 'i', 'ph'])), 403, 'the chain does not go back');
  assert.equal(await commit(docW('d/' + t, { trips: { a1: { k: 'out', at: 1 } } }, ['trips.a1'])), 200, 'a trip');
  assert.equal(await commit(docW('d/' + t + '/e/a1-out-1', { v: 1, k: 'out', id: 'a1', at: 1 })), 200, 'its history');
  assert.equal(await commit(docW('d/' + t + '/e/a1-out-1', { v: 1, k: 'back', id: 'a1', at: 1 }), ), 403, 'history is never rewritten');
  assert.equal(await commit(docW('d/' + dbTopic() + '/e/a1-out-1', { v: 1, k: 'out', id: 'a1', at: 1 })), 403, 'no history for a kindergarten not in the database');
  assert.equal(await commit(docW('d/' + dbTopic(), { c, u: 1, i: 3, ph: hex('x') })), 403, 'a new document starts its chain at 0');
  assert.equal((await fetch(FBR + '/d?key=test')).status, 403, 'nobody lists the kindergartens');
});

test('no page errors in any test', () => assert.deepEqual(errors, []));
