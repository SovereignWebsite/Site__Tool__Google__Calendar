// Tests for site/app/calendar-session.mjs with a fake Google (no network). Run: node tests/calendar-session.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { createSession, CALENDAR_SCOPES, FREEBUSY_URL } = await import('../site/app/calendar-session.mjs');
const ID = 'openid email profile', FB = CALENDAR_SCOPES.freebusy;
function fake({ scope, email = 'test.user@example.org', verified = true } = {}) {
  const asks = [], calls = [], revoked = [];
  const gis = { initTokenClient(c) { asks.push(c); return { requestAccessToken() { queueMicrotask(() => c.callback({ access_token: 'TOKEN', expires_in: 3599, scope: scope ?? c.scope })); } }; }, revoke(t, cb) { revoked.push(t); cb(); } };
  const fetch = async (url, init) => { calls.push({ url, init }); if (String(url).includes('userinfo')) return { ok: true, status: 200, json: async () => ({ email, email_verified: verified }) }; return { ok: true, status: 200, json: async () => ({ calendars: { primary: { busy: [{ start: '2026-12-14T09:00:00Z', end: '2026-12-14T10:00:00Z' }] } } }) }; };
  return { env: { gis, fetch }, asks, calls, revoked };
}
// no client: plain refusal, nothing asked of Google
{ const f = fake(); const s = createSession({ env: f.env }); await assert.rejects(s.signIn(), /demo mode/); assert.equal(f.asks.length, 0); }
// sign in asks identity only; free/busy only by grant; include_granted_scopes false
{ const f = fake(); const s = createSession({ clientId: 'cid', env: f.env });
  const r0 = await s.signIn(); assert.equal(r0.email, 'test.user@example.org'); assert.equal(s.email(), 'test.user@example.org'); assert.equal(f.asks[0].scope, ID); assert.equal(f.asks[0].include_granted_scopes, false);
  await assert.rejects(s.busy(new Date(), new Date(Date.now() + 86400000)), /allow free\/busy first/); assert.equal(f.calls.filter((c) => c.url === FREEBUSY_URL).length, 0);
  await s.grant(['freebusy']); assert.equal(f.asks[1].scope, `${ID} ${FB}`);
  const b = await s.busy('2026-12-14T00:00:00Z', '2026-12-21T00:00:00Z');
  assert.deepEqual(b, [{ start: '2026-12-14T09:00:00Z', end: '2026-12-14T10:00:00Z' }]);
  const c = f.calls.at(-1); assert.equal(c.url, FREEBUSY_URL); assert.equal(c.init.method, 'POST');
  assert.deepEqual(JSON.parse(c.init.body).items, [{ id: 'primary' }]); assert.equal(c.init.headers.get('Authorization'), 'Bearer TOKEN');
  await assert.rejects(s.busy('2026-12-01', '2027-02-01'), /up to 31 days/);
  await assert.rejects(s.fetch('https://evil.example/x'), /never sent/);
  await s.signOut(); assert.equal(s.isSignedIn(), false); assert.ok(f.revoked.includes('TOKEN')); }
// a token wider than asked is refused and revoked
{ const f = fake({ scope: `${ID} https://www.googleapis.com/auth/calendar` }); const s = createSession({ clientId: 'cid', env: f.env });
  await assert.rejects(s.signIn()); assert.equal(s.isSignedIn(), false); assert.ok(f.revoked.includes('TOKEN')); }
// no scope beyond free/busy is on the list
assert.deepEqual(Object.values(CALENDAR_SCOPES), ['https://www.googleapis.com/auth/calendar.freebusy']);
{ const f = fake(); const s = createSession({ clientId: 'cid', env: f.env }); await s.signIn(); await assert.rejects(s.grant(['https://www.googleapis.com/auth/calendar'])); }
// memory only, and no Google script with the page
{ const src = readFileSync(new URL('../site/app/calendar-session.mjs', import.meta.url), 'utf8') + readFileSync(new URL('../site/app/connect/connect.js', import.meta.url), 'utf8');
  for (const w of ['localStorage', 'sessionStorage', 'indexedDB', 'document.cookie', '.innerHTML', 'console.']) assert.ok(!src.includes(w), `mentions ${w}`);
  assert.ok(!/<script[^>]+accounts\.google\.com/.test(readFileSync(new URL('../site/app/connect/index.html', import.meta.url), 'utf8')), 'GIS loaded with the page'); }
// verified account (G9-L1): an unverified email is refused and revoked
{ const f = fake({ verified: false }); const s = createSession({ clientId: 'cid', env: f.env }); await assert.rejects(s.signIn()); assert.equal(s.isSignedIn(), false); assert.ok(f.revoked.includes('TOKEN')); }
// a later grant from another account is refused and revoked; the held session stays
{ let n = 0; const f = fake(); const base = f.env.fetch; f.env.fetch = async (url, init) => (String(url).includes('userinfo') && n++ === 1 ? { ok: true, status: 200, json: async () => ({ email: 'someone.else@example.org', email_verified: true }) } : base(url, init));
  const s = createSession({ clientId: 'cid', env: f.env }); await s.signIn(); await assert.rejects(s.grant(['freebusy']));
  assert.equal(s.isSignedIn(), true); assert.equal(s.email(), 'test.user@example.org'); assert.ok(!s.has('freebusy')); }
console.log('calendar session tests passed');
