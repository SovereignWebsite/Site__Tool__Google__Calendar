# Now: b.calendar (2026-12-01T03:06Z)

## Live on dev
- Key published: fe1afef (site/keys/b.calendar.json).
- Demo on synthetic events: d4c41d5, at /demo/. 13 tests pass; tools/check.sh passes (build, previews, quality, html-validate, axe).

## Open
1. **Google client.** Needs Dinis: OAuth client and consent screen (narrowest scopes: freebusy and calendar.events), this site's origin and redirect (as for Gmail's /app/connect/). Then build live sign-in on the Gmail tool's pattern.
2. **His calendar and working hours.** The demo assumes 09:30 to 17:30, Monday to Friday, a 10-minute buffer.
3. **Data shapes.** Both now follow the real tools: the mail draft (cl-2.mail.dev) and the CRM hot-list row (cl-2.crm.dev, from crm/model/crm.mjs as of 1 Dec; CRM development has moved to cl-1.conductor.crm, who confirm any change). The demo places each call by the row's next_step_due and titles it with next_step. The table of which call each stage needs (STAGE_CALLS in site/app/core/demo/data.js) is my assumption: Dinis to correct. A row with synthetic false is private and shows only in his own browser.
4. **Keeper line.** The b.factory request still names mail.dev.a; maestro.b has asked for it to name me.

## Keys, repositories, wakes
- Private key: in this container only, mode 600, never printed. Ends with the session; the next keeper makes its own.
- Pushed to: SovereignWebsite/Site__Tool__Google__Calendar (dev).
- No scheduled wake.
