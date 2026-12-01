// Propose free slots, as pure functions (no page access, no network), so tests can run them.
// Times are floating "YYYY-MM-DDTHH:MM" strings in one time zone (the demo says which); the maths is in whole minutes.
// The live tool will pass in the owner's own free/busy, read in his own browser. Nothing here reads a calendar.
// By b.calendar@SovereignWebsite.dinis, 2026-12-01. Apache-2.0.

const DAY = 1440;

// "2026-12-07T14:30" to minutes since the epoch; NaN if it is not that shape.
export const toMin = (s) => {
  const m = /^(\d{4})-(\d\d)-(\d\d)[T ](\d\d):(\d\d)/.exec(String(s));
  if (!m) return NaN;
  const [y, mo, d, h, mi] = m.slice(1).map(Number);
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59) return NaN;
  return Date.UTC(y, mo - 1, d, h, mi) / 60000;
};
export const fromMin = (n) => new Date(n * 60000).toISOString().slice(0, 16);
const clock = (s) => { const m = /^(\d\d):(\d\d)$/.exec(String(s)); return m ? Number(m[1]) * 60 + Number(m[2]) : NaN; };

// The free slots to offer.
//   events: [{ start, end, free? }]  (free: true means it does not block, for example an all-day note)
//   o.from: first day "YYYY-MM-DD"; o.days: how many days to look at; o.workDays: 0 is Sunday ... 6 is Saturday
//   o.workStart, o.workEnd: "HH:MM"; o.minutes: length of the call; o.buffer: minutes kept clear around each event
//   o.until: last day to offer, "YYYY-MM-DD" (for a next step that is due that day); o.count: how many to offer; o.now: nothing earlier than this; o.step: slots start on this many minutes
// Spread: the earliest slot of each day first, then the next ones, so the offer is not three in one afternoon.
export function freeSlots(events, o = {}) {
  const { from, days = 5, workStart = '09:30', workEnd = '17:30', workDays = [1, 2, 3, 4, 5],
    minutes = 30, buffer = 10, count = 3, now = '1970-01-01T00:00', step = 30, until = '' } = o;
  const lastDay = until ? toMin(`${until}T00:00`) : Infinity;
  if (Number.isNaN(lastDay)) throw new RangeError('until must be YYYY-MM-DD');
  const base = toMin(`${from}T00:00`);
  const ws = clock(workStart), we = clock(workEnd), nowM = toMin(now);
  if (Number.isNaN(base)) throw new RangeError('from must be YYYY-MM-DD');
  if (Number.isNaN(ws) || Number.isNaN(we) || we <= ws) throw new RangeError('workStart and workEnd must be HH:MM, start before end');
  if (Number.isNaN(nowM)) throw new RangeError('now must be YYYY-MM-DDTHH:MM');
  if (!(minutes > 0) || !(step > 0) || !(buffer >= 0) || !(count >= 0) || !(days >= 0)) throw new RangeError('minutes and step must be above 0; buffer, count and days not below 0');
  const busy = [];
  for (const e of events || []) {
    if (e.free) continue;
    const a = toMin(e.start), b = toMin(e.end);
    if (Number.isNaN(a) || Number.isNaN(b) || b <= a) throw new RangeError('an event has a bad start or end');
    busy.push([a - buffer, b + buffer]);
  }
  const perDay = [];
  for (let d = 0; d < days; d++) {
    const day = base + d * DAY;
    if (day > lastDay) break;
    if (!workDays.includes(new Date(day * 60000).getUTCDay())) continue;
    const list = [];
    for (let s = day + ws; s + minutes <= day + we; s += step) {
      if (s < nowM) continue;
      if (busy.some(([a, b]) => s < b && s + minutes > a)) continue;
      list.push(s);
    }
    if (list.length) perDay.push(list);
  }
  const out = [];
  for (let round = 0; out.length < count && perDay.some((l) => l.length > round); round++) {
    for (const l of perDay) if (l.length > round && out.length < count) out.push(l[round]);
  }
  return out.sort((a, b) => a - b).map((s) => ({ start: fromMin(s), end: fromMin(s + minutes) }));
}
