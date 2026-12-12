// The Connect page: sign in, allow free/busy, show this week's busy times. Text only (textContent), never innerHTML.
import { createSession } from '../calendar-session.mjs';
const cfg = window.CALENDAR_CONFIG || {};
const s = createSession({ clientId: cfg.clientId });
const $ = (id) => document.getElementById(id);
const say = (m, err) => { $('status').textContent = m || ''; $('status').className = 'status' + (err ? ' err' : ''); };
function show() {
  const on = s.isSignedIn();
  $('signin').hidden = on; $('signout').hidden = !on;
  $('who').textContent = on ? `Signed in as ${s.email()}.` : '';
  $('g-freebusy').disabled = !on || s.has('freebusy');
  if (s.has('freebusy')) $('g-freebusy').textContent = 'Allowed: free/busy';
  $('week').disabled = !s.has('freebusy');
}
const act = (p, ok) => p.then((r) => { say(ok(r)); show(); }, (e) => { say(e.message, true); show(); });
// Google's sign-in script loads on the first press, never with the page.
let gis = null;
const loadGis = () => (globalThis.google?.accounts?.oauth2 ? Promise.resolve() : (gis ||= new Promise((ok, no) => {
  const t = document.createElement('script'); t.src = 'https://accounts.google.com/gsi/client'; t.async = true;
  t.onload = () => ok(); t.onerror = () => { gis = null; no(new Error('Google sign-in did not load.')); }; document.head.appendChild(t);
})));
if (!cfg.clientId) { $('notready').hidden = false; $('signin').disabled = true; }
$('signin').addEventListener('click', () => act(loadGis().then(() => s.signIn()), (r) => `Connected as ${r.email}.`));
$('signout').addEventListener('click', () => act(s.signOut(), () => 'Signed out, and the token revoked at Google.'));
$('g-freebusy').addEventListener('click', () => act(s.grant(['freebusy']), () => 'Free/busy allowed.'));
$('week').addEventListener('click', () => {
  const from = new Date(), to = new Date(from.getTime() + 7 * 86400000);
  act(s.busy(from, to), (b) => {
    const list = $('busy'); list.textContent = '';
    for (const x of b) { const li = document.createElement('li'); li.textContent = `${new Date(x.start).toLocaleString('en-GB')} to ${new Date(x.end).toLocaleString('en-GB')}`; list.appendChild(li); }
    return b.length ? `${b.length} busy period(s) in the next 7 days.` : 'Free for the next 7 days.';
  });
});
show();
