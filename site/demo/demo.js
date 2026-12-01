// The demo page. Synthetic data only; no network, no storage, no Google. Text is set with textContent, never as HTML.
import { freeSlots, toMin } from '/app/core/slots.js';
import { draftInvite, problems, exactText } from '/app/core/invite.js';
import { DEMO, EVENTS, OWNERS, STAGE_CALLS, draftOf } from '/app/core/demo/data.js';

const $ = (id) => document.getElementById(id);
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
let created = [];
let owner = null;
let slot = null;

const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const allEvents = () => [...EVENTS, ...created.map((c) => ({ title: c.title, start: c.start, end: c.end, made: true }))];
const hhmm = (s) => s.slice(11);
const dayLabel = (iso) => { const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`); return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`; };
const proposals = () => owner ? freeSlots(allEvents(), { from: DEMO.weekFrom, days: 5, now: DEMO.now, workStart: DEMO.workStart, workEnd: DEMO.workEnd, minutes: STAGE_CALLS[owner.stage].minutes, count: 3 }) : [];

function draft() {
  if (!owner || !slot) return null;
  return draftInvite({ title: $('title').value, start: slot.start, end: slot.end, attendees: $('who').value, note: $('note').value, location: 'Video call (demo, no link)' });
}

function renderOwners() {
  const box = $('owners'); box.textContent = '';
  for (const o of OWNERS) {
    const l = el('label', null, 'opt');
    const r = el('input'); r.type = 'radio'; r.name = 'owner'; r.value = o.id; r.checked = owner === o;
    r.addEventListener('change', () => pick(o));
    l.append(r, ' ', el('strong', o.name), el('small', `${o.kind}, stage: ${o.stage}`), el('small', `Next step: ${o.next}`));
    box.append(l);
  }
}

function renderSlots() {
  const box = $('slots'); box.textContent = '';
  const list = proposals();
  if (!owner) { $('slot-why').textContent = 'Pick an owner first.'; return; }
  const call = STAGE_CALLS[owner.stage];
  $('slot-why').textContent = `${owner.name} is at "${owner.stage}", so the call is a ${call.minutes}-minute ${call.kind}. Free slots in working hours (${DEMO.workStart} to ${DEMO.workEnd}), kept clear of other events:`;
  if (!list.length) box.append(el('p', 'No free slot left this week.'));
  if (slot && !list.some((s) => s.start === slot.start)) slot = null;
  for (const s of list) {
    const l = el('label', null, 'opt');
    const r = el('input'); r.type = 'radio'; r.name = 'slot'; r.value = s.start; r.checked = !!slot && slot.start === s.start;
    r.addEventListener('change', () => { slot = s; renderAll(); });
    l.append(r, ' ', `${dayLabel(s.start)}, ${hhmm(s.start)} to ${hhmm(s.end)}`);
    box.append(l);
  }
}

function renderExact() {
  const d = draft();
  $('exact').textContent = d ? exactText(d) : 'Choose an owner and a slot.';
}

function renderWeek() {
  const box = $('week'); box.textContent = '';
  const props = proposals().map((s) => ({ title: 'Proposed', start: s.start, end: s.end, prop: true }));
  const days = [...new Set([...EVENTS].map((e) => e.start.slice(0, 10)))].sort();
  for (const day of days) {
    const sec = el('div', null, 'day'); sec.append(el('h3', dayLabel(day)));
    const ul = el('ul');
    const items = [...allEvents(), ...props].filter((e) => e.start.slice(0, 10) === day).sort((a, b) => toMin(a.start) - toMin(b.start));
    for (const e of items) {
      const tag = e.prop ? 'Proposed' : e.made ? `Created (demo): ${e.title}` : e.title;
      ul.append(el('li', `${hhmm(e.start)} to ${hhmm(e.end)}  ${tag}`, e.prop ? 'prop' : 'ev'));
    }
    sec.append(ul); box.append(sec);
  }
}

function renderAll() { renderOwners(); renderSlots(); renderExact(); renderWeek(); }

function pick(o) {
  owner = o; slot = null;
  $('title').value = `Call with ${o.name}: ${STAGE_CALLS[o.stage].kind}`;
  $('who').value = o.email;
  $('note').value = o.next;
  const m = draftOf(o); $('mail').textContent = `To: ${m.to[0]}\nSubject: ${m.subject}\nCRM: ${m.crm.org}, ${m.crm.person}\n\n${m.text}`;
  $('done').textContent = ''; $('errs').textContent = '';
  renderAll();
}

for (const id of ['title', 'who', 'note']) $(id).addEventListener('input', renderExact);

$('form').addEventListener('submit', (ev) => {
  ev.preventDefault();
  $('done').textContent = '';
  const d = draft();
  if (!d) { $('errs').textContent = 'Choose an owner and a slot first.'; return; }
  const bad = problems(d, { createdToday: created.length, now: DEMO.now, demoDomain: DEMO.demoDomain });
  if (bad.length) { $('errs').textContent = `Not created: ${bad.join('; ')}.`; return; }
  $('errs').textContent = '';
  created.push({ title: d.title, start: d.start, end: d.end });
  $('done').textContent = `Created in the demo only: ${d.title}, ${dayLabel(d.start)} ${hhmm(d.start)}. Nothing was sent to anyone.`;
  slot = null; renderAll();
});

$('reset').addEventListener('click', () => { created = []; owner = null; slot = null; $('title').value = ''; $('who').value = ''; $('note').value = ''; $('mail').textContent = 'Pick an owner.'; $('done').textContent = ''; $('errs').textContent = ''; renderAll(); });

renderAll();
