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

// The call each stage of the onboarding workflow usually needs.
export const STAGE_CALLS = {
  'QR sent': { kind: 'check-in', minutes: 15 },
  'Uploads in': { kind: 'photo review', minutes: 30 },
  'Site built': { kind: 'walkthrough', minutes: 30 },
  'Editing': { kind: 'catch-up', minutes: 15 },
};

// The hot list, as the CRM shows it (synthetic). Each row carries CRM ids (never names go in a draft) and a mail draft in the
// shape the Gmail tool keeps (one JSON file per draft, exactly one recipient; format from cl-2.mail.dev, a proposal, demo only).
export const OWNERS = [
  { id: 'a', name: 'Example Owner A (demo)', kind: 'artist', stage: 'QR sent', next: 'Ask if the QR code opened their vault.', email: 'owner-a@example.org',
    crm: { org: 'org-demo01', person: 'person-demo01' },
    mail: 'Hello Example Owner A,\n\nDid the QR code open your vault? A quick call would let me show you where to add your photos.\n\nDinis' },
  { id: 'b', name: 'Example Owner B (demo)', kind: 'trader', stage: 'Uploads in', next: 'Go through the photos and pick the front page.', email: 'owner-b@example.org',
    crm: { org: 'org-demo02', person: 'person-demo02' },
    mail: 'Hello Example Owner B,\n\nYour photos are in. Shall we spend half an hour choosing the ones for your front page?\n\nDinis' },
  { id: 'c', name: 'Example Owner C (demo)', kind: 'musician', stage: 'Site built', next: 'Walk them through the finished site.', email: 'owner-c@example.org',
    crm: { org: 'org-demo03', person: 'person-demo03' },
    mail: 'Hello Example Owner C,\n\nYour site is built. I would like to walk you through it and hear what you would change.\n\nDinis' },
  { id: 'd', name: 'Example Owner D (demo)', kind: 'venue', stage: 'Editing', next: 'Check the new opening hours went live.', email: 'owner-d@example.org',
    crm: { org: 'org-demo04', person: 'person-demo04' },
    mail: 'Hello Example Owner D,\n\nA short call to check your new opening hours look right on the site?\n\nDinis' },
];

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

// A mail draft as the mail tool keeps it, for the demo (reserved example domain, invented ids).
export const draftOf = (o) => ({
  v: 1, id: `demo-call-${o.id}`, crm: o.crm, to: [o.email], subject: `A call about your site, ${o.kind}`,
  text: o.mail, attachments: [], created_at: '2026-12-07T08:00:00Z', created_by: 'demo.calendar@example.org',
});
