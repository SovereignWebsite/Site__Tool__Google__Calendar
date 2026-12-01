// Tests for the pure modules. Run: node --test tools/test.mjs   (no install needed)
import test from 'node:test';
import assert from 'node:assert/strict';
import { freeSlots, toMin, fromMin } from '../site/app/core/slots.js';
import { draftInvite, problems, exactText, MAX_ATTENDEES, MAX_PER_DAY } from '../site/app/core/invite.js';
import { DEMO, EVENTS, OWNERS, STAGE_CALLS, draftOf } from '../site/app/core/demo/data.js';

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

test('every demo owner gets a slot from the demo week', () => {
  for (const o of OWNERS) {
    const call = STAGE_CALLS[o.stage];
    assert.ok(call, `a call for ${o.stage}`);
    const s = freeSlots(EVENTS, { ...week, minutes: call.minutes, count: 3 });
    assert.equal(s.length, 3);
    for (const x of s) assert.ok(!EVENTS.some((e) => toMin(x.start) < toMin(e.end) && toMin(x.end) > toMin(e.start)));
  }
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

test('the demo data is synthetic', () => {
  assert.ok(OWNERS.every((o) => o.email.endsWith('@' + DEMO.demoDomain) && o.name.includes('(demo)')));
  assert.ok(EVENTS.every((e) => e.title.includes('(demo)')));
});

test('each demo mail draft has the shape the mail tool keeps', () => {
  const ok = /^[A-Za-z0-9._-]{1,80}$/;
  for (const o of OWNERS) {
    const d = draftOf(o);
    assert.equal(d.v, 1); assert.match(d.id, ok);
    assert.ok(d.crm.org && d.crm.person && !('name' in d.crm));
    assert.equal(d.to.length, 1); assert.ok(d.to[0].endsWith('@example.org'));
    assert.ok(d.subject && !/[\r\n]/.test(d.subject) && d.text);
    assert.deepEqual(d.attachments, []);
    assert.deepEqual(Object.keys(d).sort(), ['attachments', 'created_at', 'created_by', 'crm', 'id', 'subject', 'text', 'to', 'v']);
  }
});
