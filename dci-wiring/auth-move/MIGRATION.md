Lane W30 (first-bucket-studios).
Founder locked 2026-12-03: all apps move to dci-auth.
Primary sign in in this config is dci-auth.
dci-auth is enabled in test and in preview only.
Production default is off until live OAuth registration is done.
Live OAuth registration is not done. This lane does not register an OAuth app. Registration is a founder handoff.
better-auth remains the fallback and is not removed.
The wave1 adapter flag is left as it was. This lane does not flip flags outside dci-wiring/auth-move.
This module makes no network call.
