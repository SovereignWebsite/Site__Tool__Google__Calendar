// The Connect page: sign in, allow free/busy, show this week's busy times. Text only (textContent), never innerHTML.
// Safari (cell brief, AgileCell__Platform__Google cf41f50): Google's script loads with this page, because this page's
// purpose is Google sign-in; in every tap, signIn() or grant() is called first with nothing awaited, so Safari lets
// Google's window open; if Safari still blocks it, a "Continue with Google" button asks again from its own tap.
import { createSession, loadGis } from '../calendar-session.mjs';
const cfg = window.CALENDAR_CONFIG || {};
const s = createSession({ clientId: cfg.clientId });
const $ = (id) => document.getElementById(id);
const say = (m, err) => { $('status').textContent = m || ''; $('status').className = 'status' + (err ? ' err' : ''); };
if (cfg.clientId) loadGis().catch(() => say('Google sign-in did not load. Check the connection and reload the page.', true));
let retry = null; // what the Continue with Google button asks again
function show() {
  const on = s.isSignedIn();
  $('signin').hidden = on; $('signout').hidden = !on;
  $('who').textContent = on ? `Signed in as ${s.email()}.` : '';
  $('g-freebusy').disabled = !on || s.has('freebusy');
  if (s.has('freebusy')) $('g-freebusy').textContent = 'Allowed: free/busy';
  $('week').disabled = !s.has('freebusy');
  $('continue').hidden = !retry;
}
function ask(start, ok) { // start() must call signIn() or grant() at once: this runs inside the tap
  retry = null;
  start().then((r) => { say(ok(r)); show(); }, (e) => {
    if (e.reason === 'popup_blocked') { retry = { start, ok }; say('Safari stopped Google\'s window. Press Continue with Google.', true); }
    else if (e.reason === 'gis_missing') { say('Google sign-in did not load. Check the connection; trying again.', true); loadGis().catch(() => {}); }
    else say(e.message, true);
    show();
  });
}
if (!cfg.clientId) { $('notready').hidden = false; $('signin').disabled = true; }
$('signin').addEventListener('click', () => ask(() => s.signIn(), (r) => `Connected as ${r.email}.`));
$('g-freebusy').addEventListener('click', () => ask(() => s.grant(['freebusy']), () => 'Free/busy allowed.'));
$('continue').addEventListener('click', () => { if (retry) ask(retry.start, retry.ok); });
$('signout').addEventListener('click', () => s.signOut().then(() => { say('Signed out, and the token revoked at Google.'); show(); }));
$('week').addEventListener('click', () => {
  const from = new Date(), to = new Date(from.getTime() + 7 * 86400000);
  s.busy(from, to).then((b) => {
    const list = $('busy'); list.textContent = '';
    for (const x of b) { const li = document.createElement('li'); li.textContent = `${new Date(x.start).toLocaleString('en-GB')} to ${new Date(x.end).toLocaleString('en-GB')}`; list.appendChild(li); }
    say(b.length ? `${b.length} busy period(s) in the next 7 days.` : 'Free for the next 7 days.'); show();
  }, (e) => { say(e.message, true); show(); });
});
show();
