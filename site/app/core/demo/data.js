// Synthetic data for the demo. Every person, address and event here is invented: nothing is real, and nothing here is a
// copy of the CRM or the mail tool. The shapes follow what those tools show Dinis (a hot list row with a stage and a next
// step; a mail draft), so the live version can replace this file and nothing else.
// By b.calendar@SovereignWebsite.dinis, 2026-12-01. Apache-2.0.

export const DEMO = {
  zone: 'Europe/London (demo)',
  now: '2026-12-07T08:00',
  weekFrom: '2026-12-07',
  demoDomain: 'example.org',
  workStart: '09:30', workEnd: '17:30',
};

// The call each stage of the onboarding workflow usually needs, by the CRM's stage id. This table is the calendar keeper's
// own assumption, for Dinis to correct. A stage not listed gets a 15-minute check-in.
export const STAGE_CALLS = {
  'invited': { kind: 'introduction', minutes: 15 },
  'qr-sent': { kind: 'check-in', minutes: 15 },
  'uploads-in': { kind: 'photo review', minutes: 30 },
  'designs-ready': { kind: 'design choice', minutes: 30 },
  'live': { kind: 'walkthrough', minutes: 30 },
  'editing': { kind: 'catch-up', minutes: 15 },
};
export const DEFAULT_CALL = { kind: 'check-in', minutes: 15 };

// The hot list, in the shape of cl-2.crm.dev's hotList() rows (schema from crm/model/crm.mjs as of 1 Dec 2026; CRM
// development has moved to cl-1.conductor.crm, so they confirm any change). Entirely made up, so every row is synthetic.
// Order as the CRM gives it: overdue first, then waiting on Dinis, then the most days, then the name A to Z.
// A row with synthetic false is private and would be shown only in the owner's own browser.
export const ROWS = [
  { case: 'demo-0001', org: 'org-demo01', name: 'Example Gallery (demo)', person: { id: 'person-demo01', name: 'Alex Example' },
    stage: 'qr-sent', stage_name: 'QR sent', waits: 'owner', step: 2, since: '2026-12-03T10:00:00Z', days: 4,
    next_step: 'Check the QR code opened their vault', next_step_due: '2026-12-06', overdue: true, synthetic: true },
  { case: 'demo-0002', org: 'org-demo02', name: 'Example Bakery (demo)', person: { id: 'person-demo02', name: 'Sam Example' },
    stage: 'uploads-in', stage_name: 'Uploads in', waits: 'dinis', step: 3, since: '2026-12-05T10:00:00Z', days: 2,
    next_step: 'Choose the front-page photos with the owner', next_step_due: '2026-12-09', overdue: false, synthetic: true },
  { case: 'demo-0004', org: 'org-demo04', name: 'Example Venue (demo)', person: { id: 'person-demo04', name: 'Kit Example' },
    stage: 'editing', stage_name: 'Editing', waits: 'keeper', step: 8, since: '2026-12-01T10:00:00Z', days: 6,
    next_step: 'Check the new opening hours went live', next_step_due: '2026-12-11', overdue: false, synthetic: true },
  { case: 'demo-0003', org: 'org-demo03', name: 'Example Band (demo)', person: { id: 'person-demo03', name: 'Jo Example' },
    stage: 'designs-ready', stage_name: 'Designs ready', waits: 'owner', step: 5, since: '2026-12-04T10:00:00Z', days: 3,
    next_step: 'Owner picks one of the three designs', next_step_due: '2026-12-10', overdue: false, synthetic: true },
];

// A row has no address: the CRM joins contact details in Dinis's browser only. The demo invents them, by person id.
export const EMAILS = { 'person-demo01': 'alex@example.org', 'person-demo02': 'sam@example.org', 'person-demo03': 'jo@example.org', 'person-demo04': 'kit@example.org' };

// The mail draft that sits beside each case (synthetic text).
export const MAILS = {
  'demo-0001': 'Hello Alex,\n\nDid the QR code open your vault? A quick call would let me show you where to add your photos.\n\nDinis',
  'demo-0002': 'Hello Sam,\n\nYour photos are in. Shall we spend half an hour choosing the ones for your front page?\n\nDinis',
  'demo-0003': 'Hello Jo,\n\nThree designs are ready. Shall we look at them together and pick one?\n\nDinis',
  'demo-0004': 'Hello Kit,\n\nA short call to check your new opening hours look right on the site?\n\nDinis',
};

// Dinis's week, invented. Times are in the demo zone.
export const EVENTS = [
  { title: 'Team stand-up (demo)', start: '2026-12-07T09:30', end: '2026-12-07T10:00' },
  { title: 'Deep work (demo)', start: '2026-12-07T10:00', end: '2026-12-07T12:30' },
  { title: 'Lunch (demo)', start: '2026-12-07T12:30', end: '2026-12-07T13:30' },
  { title: 'Customer call (demo)', start: '2026-12-07T15:00', end: '2026-12-07T16:00' },
  { title: 'Team stand-up (demo)', start: '2026-12-08T09:30', end: '2026-12-08T10:00' },
  { title: 'Workshop (demo)', start: '2026-12-08T10:00', end: '2026-12-08T16:30' },
  { title: 'Team stand-up (demo)', start: '2026-12-09T09:30', end: '2026-12-09T10:00' },
  { title: 'Review (demo)', start: '2026-12-09T11:00', end: '2026-12-09T12:00' },
  { title: 'Lunch (demo)', start: '2026-12-09T12:30', end: '2026-12-09T13:30' },
  { title: 'Team stand-up (demo)', start: '2026-12-10T09:30', end: '2026-12-10T10:00' },
  { title: 'Planning (demo)', start: '2026-12-10T14:00', end: '2026-12-10T15:30' },
  { title: 'Team stand-up (demo)', start: '2026-12-11T09:30', end: '2026-12-11T10:00' },
  { title: 'Deep work (demo)', start: '2026-12-11T10:00', end: '2026-12-11T13:00' },
];

// A mail draft as the mail tool keeps it, for the demo (reserved example domain, invented ids). CRM ids, never names.
export const draftOf = (row) => ({
  v: 1, id: `demo-call-${row.case}`, crm: { org: row.org, person: row.person.id }, to: [EMAILS[row.person.id]],
  subject: `A call about your site: ${row.stage_name.toLowerCase()}`, text: MAILS[row.case], attachments: [],
  created_at: '2026-12-07T08:00:00Z', created_by: 'demo.calendar@example.org',
});
