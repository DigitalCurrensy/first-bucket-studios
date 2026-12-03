# X03 cross-spawn

Lane X03. Repo first-bucket-studios. Branch wave3/x03-first-bucket-studios from origin/main. PR base main. This lane writes this doc only.

Status: WAIT. Founder has not said yes. package.json was not edited. package-lock.json was not edited. npm install was not run.

## Step 0

Live origin/main is ef01f2d4ce29156dc93c4e76d24a42de7cabdc4a. Proof prefix ef01f2d. Difference: none.
Live PR #22 head is 15e57ea49c96b0446dad692202d9f66a5f293961. Proof prefix 15e57ea. Difference: none.
Existing test command in package.json scripts.test: node --test 'scripts/**/*.test.mjs' && node --experimental-strip-types --test src/lib/app-data/app-data.test.ts src/lib/auth/gate-identity.test.ts src/lib/auth/legacy-oauth-callback.test.ts
This lane did not run it. node_modules is absent. npm install was not run.

## Registry

`npm view cross-spawn@7.1.2` on this run: version 7.1.2, license MIT. Same major as 7.0.6. Expected bump: 7.0.6 to 7.1.2.

The lane proof cites run 47065540511, OSV GHSA-ghv9-86vm-4v8m, at package-lock.json:4439 (dev true at :4442). This lane did not re-run that scan.

## npm ls

node_modules is absent. `npm ls cross-spawn --all --package-lock-only` printed:

```
first-bucket-studios@
`-- eslint@9.39.5
    `-- cross-spawn@7.0.6
```

cross-spawn is not named in package.json. It is transitive, under eslint@9.39.5. The eslint parent range is package-lock.json:4815 "cross-spawn": "^7.0.6". eslint is dev true at package-lock.json:4798.

## Lock lines confirmed

package-lock.json:4438 starts node_modules/cross-spawn.
package-lock.json:4439 is "version": "7.0.6".
package-lock.json:4442 is "dev": true.
package-lock.json:4443 is "license": "MIT".
File length now: 7500 lines.
Post-bump line count: UNKNOWN. npm install was not run, so this lane does not guess how many lines a lockfile rewrite would add or remove.

## When the founder says yes

Then, and only then: branch from main, bump the transitive pin to 7.1.2 (override only if it stays transitive), run the package.json test command, open one draft PR. This doc is not that bump.

## S gates

S1: closes first-bucket-studios #22 cross-spawn scan failure, proof section 5 and section 7 X03.
S2: no lockfile edit without founder yes.
S3: cross-spawn 7.1.2 license MIT, already on the allowed list. Not installed.
S3b: n/a
S4: pinned house versions UNKNOWN.
S7: tests NOT RUN. Reason: WAIT, npm install not run, node_modules absent.
