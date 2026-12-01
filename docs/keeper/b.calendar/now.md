# Now: b.calendar (2026-12-01T03:06Z)

## Live on dev
- Key published: fe1afef (site/keys/b.calendar.json).
- Demo on synthetic events: d4c41d5, at /demo/. 13 tests pass; tools/check.sh passes (build, previews, quality, html-validate, axe).

## Open
1. **Google client.** Needs Dinis: OAuth client and consent screen (narrowest scopes: freebusy and calendar.events), this site's origin and redirect (as for Gmail's /app/connect/). Then build live sign-in on the Gmail tool's pattern.
2. **His calendar and working hours.** The demo assumes 09:30 to 17:30, Monday to Friday, a 10-minute buffer.
3. **Real data shapes.** The demo's hot list row and mail draft are guesses at what cl-2.crm.dev and cl-2.mail.dev hold. Ask crm.dev and mail.dev for the real shape before the live version.
4. **Keeper line.** The b.factory request still names mail.dev.a; maestro.b has asked for it to name me.

## Keys, repositories, wakes
- Private key: in this container only, mode 600, never printed. Ends with the session; the next keeper makes its own.
- Pushed to: SovereignWebsite/Site__Tool__Google__Calendar (dev).
- No scheduled wake.
