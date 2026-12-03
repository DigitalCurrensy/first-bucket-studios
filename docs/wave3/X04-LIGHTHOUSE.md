# X04 Lighthouse: first-bucket-studios

Lane X04. Repo DigitalCurrensy/first-bucket-studios. Measured 2026-12-03. Measure only. No visual edit.

## Step 0
- origin/main: `ef01f2d4ce29156dc93c4e76d24a42de7cabdc4a`. Matches the wave table.
- Branch `wave3/x04-first-bucket-studios` starts there. PR base is main.
- `gh pr list` open includes #22 wave2/w14 15e57ea, #21 wave2/w24 3d05ce0, #20 wave2/w30 323092b. Those heads match section 5. Later draft #23 wave3/x03-cross-spawn 999e0f6 is another lane. This file list does not touch the lockfile.
- Build used: `npm run build` (`node scripts/with-app-env.mjs vite build && node scripts/fix-ssr-exportall.mjs && npm run db:migrate`). Exit 0. `npm ci` completed.
- `db:migrate` printed that DATABASE_URL was not set and it skipped, with the PGLite fallback note. No remote database.
- Serve used: `npm run preview -- --host 127.0.0.1 --port 4175 --strictPort`. Log line: `Local: http://127.0.0.1:4175/`. Root returned HTTP 200. The script default host was not used.
- Existing test command: `node --test 'scripts/**/*.test.mjs' && node --experimental-strip-types --test src/lib/app-data/app-data.test.ts src/lib/auth/gate-identity.test.ts src/lib/auth/legacy-oauth-callback.test.ts`. Not run this lane.

## Tools
- Lighthouse 13.7.0, license Apache-2.0 (npm view, then `npx lighthouse@13.7.0 --version`).
- Chrome for Testing 156.0.8078.4, already on disk at `/opt/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell`. Chromium license BSD-3-Clause. No browser install.
- `CHROME_PATH` was set to that binary. Flags: `--no-sandbox --disable-dev-shm-usage --disable-gpu`.
- Node v22.23.3. npm 10.9.9.

## Route
Root only: `http://127.0.0.1:4175/`. No verify script names a route.

## Scores
`categories.*.score` is 0 to 1. Displayed score is `round(score * 100)`.

| form | performance | accessibility | best-practices | seo | fetchTime |
|---|---|---|---|---|---|
| mobile | 0.61 (61) | 1 (100) | 1 (100) | 1 (100) | 2026-12-03T17:14:45.845Z |
| desktop | 0.9 (90) | 1 (100) | 1 (100) | 1 (100) | 2026-12-03T17:15:02.298Z |

JSON: `docs/wave3/lighthouse/mobile.json` and `docs/wave3/lighthouse/desktop.json`. Lighthouse 13.7.0. finalUrl `http://127.0.0.1:4175/`.

## Budget
no budget in repo

## S3b
NOT RUN. No verify script in package.json. No forbidden-string script. No palette script.
Not-Index layout: NOT RUN. Ultra 3D: NOT RUN.

## S4
Pinned house packages in package.json: none. UNKNOWN.

## Native
No `ios`, `android`, or `desktop` client directory in this repo.
Across the lane: `open-hood/apps/native` is an Expo client (scripts `ios` and `android`) with no committed `ios/` or `android/` tree. `clip-or-not/docs/native` is docs only (`FUTURE.md`, `Info.plist`, `PrivacyInfo.xcprivacy`, `README.md`). No native build.

## Needs founder yes
- Merge this draft.
- Any rerun, lockfile edit, or visual change. This lane did not edit UI, workflows, or lockfiles.
- PAYOUT_RAIL_ENABLED stays unset.

Draft. Do not merge without founder yes.

