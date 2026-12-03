# W14 scan fix

Verdict: PREEXISTING. Product code was not patched. The blocking package is already on main, and none of the wave 1 diffs touch it.

## Live check vs the 2026-12-03 proof line

Proof said each of pull requests 15, 16, 17, 18, and 19 has scan failure, ci success, and House pin + visual loop success. Dependabot scan failures were left UNKNOWN.

Live `gh pr checks` on 2026-12-03 matches that for every one of those five pulls:

- `scan` fail
- `ci` pass
- `House pin + visual loop` pass
- `Vercel` pass
- `Vercel Preview Comments` pass

## What the scan log said

Read in full: run 47065540511, job scan 144111473405, pull request 15, head d4ed063b5906bc328624ac24c3ac236fc723df7a.

Job steps: trivy report, trivy block, and osv-scanner report succeeded. `osv gate (block on HIGH/CRITICAL, CVSS >= 7.0)` exited 1.

The only blocking row was:

`9.2 cross-spawn@7.0.6 GHSA-ghv9-86vm-4v8m`

Rows below 7.0 in that same log (not the exit cause): fast-uri@3.1.8, minimatch@10.2.6, seroval@1.6.9.

Trivy did not fail the HIGH/CRITICAL block on this repo. The lockfile marks this package dev, and the workflow sets `ignore-unfixed` plus a dev-dependency suppression in Trivy. OSV still counts it.

The same blocking OSV row is in the failed logs for the other four heads:

| PR | Head | Security run | Scan job |
| --- | --- | --- | --- |
| 15 | d4ed063b5906bc328624ac24c3ac236fc723df7a | 47065540511 | 144111473405 |
| 16 | 0f02663b7c78b2393f3f7315edaa008a21e47b24 | 47065549037 | 144111505064 |
| 17 | 12dfd18e5c4b2f1c691cfa6570ceee7c8013d1cf | 47065556116 | 144111527876 |
| 18 | 8426aa3fdbd089aa979d0aea929a08e94b8e5f1d | 47065566632 | 144111564587 |
| 19 | 010bc943bf2867656ec6dd63a360e75ecea08922 | 47065575673 | 144111592368 |

## Why this is PREEXISTING

`package-lock.json` git blob `c411364fd0e138b9ba3aaebe387038c80ce201d0` is the same on main `ef01f2d4ce29156dc93c4e76d24a42de7cabdc4a` and on gtm/a05, gtm/a11, gtm/a17, gtm/a22, and gtm/a28.

`package-lock.json:4439` is `"version": "7.0.6"` under `node_modules/cross-spawn` (block starts at line 4438). `package-lock.json:4442` is `"dev": true`.

Wave 1 diffs do not include `package-lock.json` or `package.json`:

- 15: `dci-wiring/auth/**`
- 16: `dci-wiring/pay/**`
- 17: `dci-wiring/store/**`
- 18: `dci-wiring/events/**`
- 19: `dci-wiring/console/**`

Last security workflow success on main was run 46494379309 (2026-11-30, merge of pull request 14, message "Fix high and critical dependency alerts"). cross-spawn 7.0.6 is still the pin after that merge. This lane did not re-run OSV.

`package-lock.json` is outside this lane's file list. It was not edited. No product code was edited.

## Tests

Existing test command in `package.json`:

`node --test 'scripts/**/*.test.mjs' && node --experimental-strip-types --test src/lib/app-data/app-data.test.ts src/lib/auth/gate-identity.test.ts src/lib/auth/legacy-oauth-callback.test.ts`

That suite is the app suite (10 script test files plus 3 src tests). This lane did not change it. Full suite: NOT RUN.

This lane ran only `node --test dci-wiring/scan-fix/finding.test.mjs`.

## UNKNOWN

- Whether removing or upgrading the dev pin clears the OSV gate on today's database. Not run. Outside the file list.
- Current Dependabot pull request rollup. Not re-listed in this lane.
