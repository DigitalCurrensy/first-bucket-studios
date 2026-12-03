# W24 proof

Repo: DigitalCurrensy/first-bucket-studios
Lane: W24
Base: main
Main sha measured: ef01f2d4ce29156dc93c4e76d24a42de7cabdc4a
Main subject: Merge pull request #14 from DigitalCurrensy/cursor/fix-dependabot-alerts-09f8
Host: Linux x86_64
node: v22.23.3
npm: 10.9.9
Test measured: 2026-12-03T09:01:42Z to 2026-12-03T09:01:45Z

## Wave line vs live

Wave proof line (2026-12-03): A05, A11, A17, A22, A28 existing test command NOT RUN.

Live at measurement:

- A05 #15, A11 #16, A17 #17, A22 #18, A28 #19 are open drafts.
- Main HEAD is the dependabot merge #14 above, not those drafts.
- package.json:49 defines a test script.

Difference: the suite on main was not run in the wave line. This lane ran it on main, not on those draft heads.

## Test command

File: package.json:49

Command: npm test

Script: node --test 'scripts/**/*.test.mjs' && node --experimental-strip-types --test src/lib/app-data/app-data.test.ts src/lib/auth/gate-identity.test.ts src/lib/auth/legacy-oauth-callback.test.ts

Install before the test, because gate-identity.test.ts imports jose:

- Command: npm ci --no-audit --no-fund
- 2026-12-03T09:01:13Z to 2026-12-03T09:01:32Z
- Exit 0
- npm printed: added 426 packages in 19s

Time box on npm test: 240 seconds. Exit code 0. Finished. Not a timeout.

## Result

The script is two commands. Each printed its own summary. Exit 0.

First command, node --test 'scripts/**/*.test.mjs':

- tests 198
- suites 0
- pass 194
- fail 0
- cancelled 0
- skipped 4
- todo 0
- duration_ms 1858.8484

The 4 skips, quoted from the log:

- SKILL.md and AGENTS.md name the marker path and bound this script uses # SKIP gitignored agent docs are not in this checkout
- the sections that own the brand-task prohibition never affirm a wait # SKIP gitignored agent docs are not in this checkout
- SKILL.md tells the pass to self-check with the flag this CLI accepts # SKIP gitignored agent docs are not in this checkout
- every hand-over the og skill prints is one this script accepts # SKIP gitignored og skill is not in this checkout

Second command, the three src/lib files:

- tests 36
- suites 9
- pass 36
- fail 0
- cancelled 0
- skipped 0
- todo 0
- duration_ms 647.538401

Sum of the two printed summaries (not a third runner total): tests 234, pass 230, fail 0, skipped 4.

## Lighthouse and S3b

command -v lighthouse: not found
command -v google-chrome: not found
command -v google-chrome-stable: not found
command -v chromium: not found
command -v chromium-browser: not found
command -v chrome: not found

Lighthouse: NOT RUN
S3b Lighthouse gate: NOT RUN
Reason: lighthouse and chrome are not on PATH. Not installed. No score. Not a PASS.

## UNKNOWN

- Lighthouse score
- The gitignored agent docs and og skill that the 4 skips named. They were not in this checkout, so those checks did not execute.

Draft. Do not merge without founder yes.
