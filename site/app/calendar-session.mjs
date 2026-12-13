// calendar-session.mjs: the Calendar tool's sign-in and Calendar calls, on the Google cell's shared library G17
// (vendored v0.8.0 in ./vendor/g17/, byte-identical to Site__Tool__Google__Appdata's release, pinned by a test).
// - Token handling is G17's: memory only (a reload signs out), one scope per feature from a user action,
//   include_granted_scopes off, a wider or narrower token refused and revoked.
// - Scopes (brief G8-G9; chosen by the keeper, recorded by cl-1.gcp in clients.json): free/busy only for now.
//   Booking will add calendar.app.created (a calendar the tool makes, and only its events), never full calendar access.
// - The token goes only to www.googleapis.com, over https.
// - External client, so G17's verified-account mode (v0.5.0): the account's token is checked (verified email) before it
//   is held, email() is set, and a later grant from another account is refused and revoked (cl-1.google.dev G9-L1).
// - External project (Dinis, 12 Dec 2026 23:32 UTC): any Google account, while the app is in Google's Testing mode
//   only the test users Dinis adds.
import { createSession as g17Session, loadGis, GoogleApiError, VERSION } from './vendor/g17/v0.8.0/index.mjs';

export const G17_VERSION = VERSION;
export { loadGis };
export const CALENDAR_SCOPES = Object.freeze({ freebusy: 'https://www.googleapis.com/auth/calendar.freebusy' });
export const CALENDAR_HOSTS = Object.freeze(['www.googleapis.com']);
export const FREEBUSY_URL = 'https://www.googleapis.com/calendar/v3/freeBusy';
const NO_CLIENT = 'No Google client yet: this site runs in demo mode until the client is made.';
const MAX_DAYS = 31;

/** createSession({ clientId, env }) -> G17 session for this site, plus busy(from, to). */
export function createSession({ clientId = '', env = {} } = {}) {
  const s = g17Session({ clientId, scopes: CALENDAR_SCOPES, hosts: [...CALENDAR_HOSTS], account: 'verified', env });
  const busy = async (from, to) => {
    const a = new Date(from), b = new Date(to);
    if (!(a < b) || (b - a) / 86400000 > MAX_DAYS) throw new GoogleApiError(0, `choose a range of up to ${MAX_DAYS} days`);
    if (!s.has('freebusy')) throw new GoogleApiError(403, 'allow free/busy first');
    const r = await s.fetch(FREEBUSY_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ timeMin: a.toISOString(), timeMax: b.toISOString(), items: [{ id: 'primary' }] }) });
    let j = {}; try { j = await r.json(); } catch {}
    if (!r.ok) throw new GoogleApiError(r.status, `Calendar said ${r.status}: ${j?.error?.message || 'request failed'}`);
    const cal = j.calendars?.primary || {};
    if (cal.errors?.length) throw new GoogleApiError(0, `Calendar could not read free/busy: ${cal.errors.map((e) => e.reason).join(', ')}`);
    return (cal.busy || []).map((x) => ({ start: String(x.start), end: String(x.end) }));
  };
  if (!clientId) { const refuse = () => Promise.reject(new GoogleApiError(0, NO_CLIENT)); return { ...s, signIn: refuse, grant: refuse, busy }; }
  return { ...s, busy };
}
