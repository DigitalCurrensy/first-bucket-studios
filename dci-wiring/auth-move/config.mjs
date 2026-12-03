// W30 auth move. Primary sign in is dci-auth.
// Enabled in test and preview only. Production stays off.
// No network. No OAuth app registration.

export const LANE = "W30";
export const APP = "first-bucket-studios";
export const PRIMARY = "dci-auth";
export const FALLBACK = "better-auth";
export const FALLBACK_PACKAGE = "better-auth";
export const CHECK_BETTER_AUTH = true;
export const LIVE_OAUTH_REGISTERED = false;
export const PRODUCTION_ENABLED = false;
export const TEST_ENABLED = true;
export const PREVIEW_ENABLED = true;

export const MIGRATION_NOTE = `Lane W30 (first-bucket-studios).
Founder locked 2026-12-03: all apps move to dci-auth.
Primary sign in in this config is dci-auth.
dci-auth is enabled in test and in preview only.
Production default is off until live OAuth registration is done.
Live OAuth registration is not done. This lane does not register an OAuth app. Registration is a founder handoff.
better-auth remains the fallback and is not removed.
The wave1 adapter flag is left as it was. This lane does not flip flags outside dci-wiring/auth-move.
This module makes no network call.
`;

export function authMoveConfig(stage, env = {}) {
  const name = stage === "test" || stage === "preview" || stage === "production" ? stage : "production";
  let enabled = false;
  if (name === "test") enabled = TEST_ENABLED === true;
  if (name === "preview") enabled = PREVIEW_ENABLED === true;
  if (name === "production") {
    const force = env && env.DCI_AUTH_FORCE_PRODUCTION === "true";
    enabled = force === true && LIVE_OAUTH_REGISTERED === true && PRODUCTION_ENABLED === true;
  }
  return {
    lane: LANE,
    app: APP,
    primary: PRIMARY,
    stage: name,
    enabled: enabled,
    production_enabled: PRODUCTION_ENABLED,
    test_enabled: TEST_ENABLED,
    preview_enabled: PREVIEW_ENABLED,
    fallback: FALLBACK,
    fallback_package: FALLBACK_PACKAGE,
    fallback_kept: true,
    better_auth_removed: false,
    live_oauth_registered: LIVE_OAUTH_REGISTERED,
    registers_oauth_app: false,
    oauth_registration: "founder_handoff",
    wave1_flag_flipped_outside_auth_move: false,
    network: false,
    migration_note: MIGRATION_NOTE,
  };
}
