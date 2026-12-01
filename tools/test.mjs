// Tests for the pure modules. Run: node --test tools/test.mjs   (no install needed)
import test from 'node:test';
import assert from 'node:assert/strict';
import { freeSlots, toMin, fromMin } from '../site/app/core/slots.js';
import { draftInvite, problems, exactText, MAX_ATTENDEES, MAX_PER_DAY } from '../site/app/core/invite.js';
import { DEMO, EVENTS, ROWS, STAGE_CALLS, DEFAULT_CALL, EMAILS, draftOf } from '../site/app/core/demo/data.js';

const week = { from: '2026-12-07', days: 5, now: '2026-12-07T08:00' };

test('time round trip, and bad times are NaN', () => {
  assert.equal(fromMin(toMin('2026-12-07T14:30')), '2026-12-07T14:30');
  assert.ok(Number.isNaN(toMin('tomorrow')));
  assert.ok(Number.isNaN(toMin('2026-13-01T10:00')));
});

test('an empty calendar offers the earliest slot of each day first', () => {
  const s = freeSlots([], { ...week, minutes: 30, count: 3 });
  assert.deepEqual(s.map((x) => x.start), ['2026-12-07T09:30', '2026-12-08T09:30', '2026-12-09T09:30']);
  assert.deepEqual(s[0], { start: '2026-12-07T09:30', end: '2026-12-07T10:00' });
});

test('no slot overlaps an event or its buffer', () => {
  const ev = [{ start: '2026-12-07T09:30', end: '2026-12-07T12:00' }];
  const s = freeSlots(ev, { ...week, days: 1, minutes: 30, buffer: 10, count: 20 });
  assert.equal(s[0].start, '2026-12-07T12:30');
  assert.ok(s.every((x) => toMin(x.start) >= toMin('2026-12-07T12:10')));
});

test('a slot may sit right after an event when the buffer is 0', () => {
  const ev = [{ start: '2026-12-07T09:30', end: '2026-12-07T12:00' }];
  const s = freeSlots(ev, { ...week, days: 1, minutes: 30, buffer: 0, count: 1, step: 30 });
  assert.equal(s[0].start, '2026-12-07T12:00');
});

test('weekends and the past are skipped', () => {
  const s = freeSlots([], { from: '2026-12-05', days: 4, now: '2026-12-07T10:00', minutes: 30, count: 1 });
  assert.equal(s[0].start, '2026-12-07T10:00');
  const none = freeSlots([], { from: '2026-12-05', days: 2, now: '2026-12-05T00:00' });
  assert.deepEqual(none, []);
});

test('a free event does not block', () => {
  const ev = [{ start: '2026-12-07T00:00', end: '2026-12-08T00:00', free: true }];
  assert.equal(freeSlots(ev, { ...week, days: 1, count: 1 })[0].start, '2026-12-07T09:30');
});

test('slots stay inside working hours', () => {
  const s = freeSlots([], { ...week, minutes: 60, count: 100, workStart: '10:00', workEnd: '12:00' });
  assert.ok(s.every((x) => x.start.slice(11) >= '10:00' && x.end.slice(11) <= '12:00'));
});

test('bad input throws', () => {
  assert.throws(() => freeSlots([], { from: 'x' }), RangeError);
  assert.throws(() => freeSlots([], { from: '2026-12-07', minutes: 0 }), RangeError);
  assert.throws(() => freeSlots([{ start: 'a', end: 'b' }], { from: '2026-12-07' }), RangeError);
  assert.throws(() => freeSlots([], { from: '2026-12-07', workStart: '18:00', workEnd: '09:00' }), RangeError);
});

test('every demo row gets slots from the demo week', () => {
  for (const r of ROWS) {
    const call = STAGE_CALLS[r.stage] || DEFAULT_CALL;
    const s = freeSlots(EVENTS, { ...week, minutes: call.minutes, count: 3 });
    assert.equal(s.length, 3);
    for (const x of s) assert.ok(!EVENTS.some((e) => toMin(x.start) < toMin(e.end) && toMin(x.end) > toMin(e.start)));
  }
});

test('until keeps slots on or before the due day, and offers none if none is free', () => {
  const s = freeSlots([], { ...week, count: 20, until: '2026-12-08' });
  assert.ok(s.length > 0 && s.every((x) => x.start.slice(0, 10) <= '2026-12-08'));
  const ev = [{ start: '2026-12-07T09:30', end: '2026-12-07T17:30' }];
  assert.deepEqual(freeSlots(ev, { ...week, until: '2026-12-07' }), []);
  assert.throws(() => freeSlots([], { from: '2026-12-07', until: 'x' }), RangeError);
});

const ok = () => draftInvite({ title: 'Call', start: '2026-12-08T14:00', end: '2026-12-08T14:30', attendees: 'a@example.org', note: 'Hi' });
const opts = { now: '2026-12-07T08:00', demoDomain: 'example.org' };

test('a good draft has no problems', () => assert.deepEqual(problems(ok(), opts), []));

test('each reason is reported', () => {
  const has = (patch, text, o = opts) => assert.ok(problems({ ...ok(), ...patch }, o).some((p) => p.includes(text)), text);
  has({ title: '' }, 'no title');
  has({ title: 'a\nb' }, 'line break');
  has({ end: '2026-12-08T13:00' }, 'ends before');
  has({ start: 'soon' }, 'not a time');
  has({ start: '2026-12-06T10:00', end: '2026-12-06T10:30' }, 'past');
  has({ end: '2026-12-09T00:30' }, 'midnight');
  has({ attendees: [] }, 'no attendee');
  has({ attendees: ['nope'] }, 'not an email');
  has({ attendees: ['a@example.org', 'b@example.org', 'c@example.org', 'd@example.org'] }, `at most ${MAX_ATTENDEES}`);
  has({ attendees: ['real@elsewhere.com'] }, 'demo mode only');
  has({ note: 'key: -----BEGIN PRIVATE KEY-----' }, 'private key');
  has({ note: 'tok ya29.' + 'a'.repeat(30) }, 'Google token');
  has({}, 'already created', { ...opts, createdToday: MAX_PER_DAY });
});

test('the exact text shows what will be created', () => {
  const t = exactText(ok());
  assert.match(t, /^Title: Call\nWhen: 2026-12-08 14:00 to 14:30\nWho: a@example.org\nNote: Hi$/);
});

test('each demo mail draft has the shape the mail tool keeps', () => {
  const ok = /^[A-Za-z0-9._-]{1,80}$/;
  for (const r of ROWS) {
    const d = draftOf(r);
    assert.equal(d.v, 1); assert.match(d.id, ok);
    assert.deepEqual(d.crm, { org: r.org, person: r.person.id });
    assert.equal(d.to.length, 1); assert.ok(d.to[0].endsWith('@example.org'));
    assert.ok(d.subject && !/[\r\n]/.test(d.subject) && d.text);
    assert.deepEqual(d.attachments, []);
    assert.deepEqual(Object.keys(d).sort(), ['attachments', 'created_at', 'created_by', 'crm', 'id', 'subject', 'text', 'to', 'v']);
  }
});

test('each demo row has the CRM hot-list row shape', () => {
  const STAGES = ['invited', 'qr-sent', 'uploads-in', 'consent-recorded', 'designs-ready', 'design-picked', 'live', 'editing'];
  const NAMES = ['Invited', 'QR sent', 'Uploads in', 'Consent recorded', 'Designs ready', 'Design picked', 'Live', 'Editing'];
  const KEYS = ['case', 'days', 'name', 'next_step', 'next_step_due', 'org', 'overdue', 'person', 'since', 'stage', 'stage_name', 'step', 'synthetic', 'waits'];
  for (const r of ROWS) {
    assert.deepEqual(Object.keys(r).sort(), KEYS);
    assert.match(r.case, /^(case-[0-9a-f]{6,16}|demo-\d{4})$/);
    const i = STAGES.indexOf(r.stage);
    assert.ok(i >= 0 && r.stage_name === NAMES[i] && r.step === i + 1);
    assert.ok(['owner', 'keeper', 'dinis'].includes(r.waits));
    assert.equal(r.overdue, r.next_step_due < DEMO.now.slice(0, 10));
    assert.ok(r.synthetic === true && EMAILS[r.person.id]);
  }
});

test('the demo rows are in the CRM order', () => {
  const cmp = (x, y) => (Number(y.overdue) - Number(x.overdue)) || ((y.waits === 'dinis') - (x.waits === 'dinis')) || (y.days - x.days) || x.name.localeCompare(y.name);
  assert.deepEqual(ROWS, [...ROWS].sort(cmp));
});

test('the demo data is synthetic', () => {
  assert.ok(ROWS.every((r) => r.name.includes('(demo)') && r.synthetic));
  assert.ok(EVENTS.every((e) => e.title.includes('(demo)')));
});
