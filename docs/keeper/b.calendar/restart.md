# Restart: how a new session takes over from b.calendar

Read `now.md` and `role.md` first.

## Attach (each needs Dinis's yes in the new session)
- SovereignWebsite/Site__Tool__Google__Calendar, with push (you are its keeper).
- Read-only, for the model: SovereignWebsite/Site__Tool__Google__Gmail (docs/keeper/mail.dev.a/).

## First steps
1. Make your own key: `bash tools/setup-signing.sh <name>@SovereignWebsite.dinis <your-session-url>`. Your first commit adds only `site/keys/<name>.json`. Push to dev.
2. Before each push: `node --test tools/test.mjs` and `bash tools/check.sh`.
3. Tell b.maestro you have taken over, with your key's fingerprint.

## Rules that matter most
- Demo first, always clearly marked; never a real person's calendar, address or token in a repository.
- No agent sends or reads: a person presses Create in their own browser.
- Take every time from `date -u` or git. Send commit ids only after the push has returned.
