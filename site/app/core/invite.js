// Prepare a calendar invite as a draft, and every reason a person should not create it yet, as pure functions.
// The draft is plain data. The page shows the exact text; the person reads it and presses Create in his own browser.
// Nothing here calls Google or sends anything. Same shape as the Gmail tool's approve and send.
// By b.calendar@SovereignWebsite.dinis, 2026-12-01. Apache-2.0.
import { toMin } from './slots.js';

export const MAX_ATTENDEES = 3;
export const MAX_PER_DAY = 10;
export const MAX_TITLE = 100;
export const MAX_NOTE = 1000;
const ADDRESS = /^[^\s@<>(),;:"\[\]\\]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/i;

// Text that must never go in an invite: key material and tokens (a short form of the Gmail tool's list).
const SECRETS = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'a private key'],
  [/sgit_private_vault_/, 'a vault key'],
  [/\bya29\.[\w-]{20,}/, 'a Google token'],
  [/\b(ghp|gho|ghs|github_pat)_[A-Za-z0-9_]{20,}/, 'a GitHub token'],
  [/\bsk-[A-Za-z0-9-]{20,}/, 'an API key'],
];

const list = (v) => (Array.isArray(v) ? v : v ? String(v).split(',') : []).map((a) => String(a).trim()).filter(Boolean);

// The draft, from loose input.
export function draftInvite(x = {}) {
  return {
    title: String(x.title || '').trim(), start: String(x.start || ''), end: String(x.end || ''),
    attendees: list(x.attendees), note: String(x.note || '').trim(), location: String(x.location || '').trim(),
  };
}

// Every reason not to create it; empty means the person may.
// createdToday: how many invites the tool already records as created today.
// demoDomain: in demo mode the only domain an attendee may have, so a demo can never address a real person.
export function problems(d, { createdToday = 0, now = '', demoDomain = '' } = {}) {
  const out = [];
  if (!d.title) out.push('it has no title');
  if (d.title.length > MAX_TITLE) out.push(`its title is over ${MAX_TITLE} characters`);
  if (/[\r\n]/.test(d.title)) out.push('its title has a line break');
  const a = toMin(d.start), b = toMin(d.end);
  if (Number.isNaN(a) || Number.isNaN(b)) out.push('its start or end is not a time');
  else {
    if (b <= a) out.push('it ends before it starts');
    if (now && a < toMin(now)) out.push('it starts in the past');
    if (b > a && Math.floor(a / 1440) !== Math.floor((b - 1) / 1440)) out.push('it runs past midnight');
  }
  if (!d.attendees.length) out.push('it has no attendee');
  const bad = d.attendees.filter((x) => !ADDRESS.test(x));
  if (bad.length) out.push(`not an email address: ${bad.join(', ')}`);
  if (d.attendees.length > MAX_ATTENDEES) out.push(`it has ${d.attendees.length} attendees; at most ${MAX_ATTENDEES}`);
  if (demoDomain) {
    const off = d.attendees.filter((x) => ADDRESS.test(x) && !x.toLowerCase().endsWith('@' + demoDomain));
    if (off.length) out.push(`demo mode only accepts @${demoDomain} addresses`);
  }
  if (d.note.length > MAX_NOTE) out.push(`its note is over ${MAX_NOTE} characters`);
  for (const [re, what] of SECRETS) if (re.test(`${d.title}\n${d.note}\n${d.location}`)) out.push(`it contains ${what}`);
  if (createdToday >= MAX_PER_DAY) out.push(`${createdToday} invites are already created today; the limit is ${MAX_PER_DAY}`);
  return out;
}

// The exact words the person reads before pressing Create.
export function exactText(d) {
  return [
    `Title: ${d.title}`,
    `When: ${d.start.replace('T', ' ')} to ${d.end.slice(11)}`,
    `Who: ${d.attendees.join(', ')}`,
    d.location ? `Where: ${d.location}` : '',
    d.note ? `Note: ${d.note}` : '',
  ].filter(Boolean).join('\n');
}
