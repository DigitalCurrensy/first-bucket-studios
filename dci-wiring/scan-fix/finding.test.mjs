import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const finding = JSON.parse(
  readFileSync(new URL("./finding.json", import.meta.url), "utf8"),
);

test("W14 scan block is the preexisting dev pin", () => {
  assert.equal(finding.lane, "W14");
  assert.equal(finding.verdict, "PREEXISTING");
  assert.equal(finding.product_code_patched, false);
  assert.equal(finding.wave1_touches_lockfile, false);
  assert.equal(finding.blocking.package, "cross-spawn");
  assert.equal(finding.blocking.version, "7.0.6");
  assert.equal(finding.blocking.dev, true);
  assert.equal(finding.blocking.trivy_block_step, "success");
  assert.ok(finding.blocking.ids.includes("GHSA-ghv9-86vm-4v8m"));
  const lock = readFileSync(
    new URL("../../package-lock.json", import.meta.url),
    "utf8",
  ).split("\n");
  assert.equal(
    lock[finding.blocking.version_line - 1].includes('"version": "7.0.6"'),
    true,
  );
  assert.equal(lock[finding.blocking.dev_line - 1].includes('"dev": true'), true);
  assert.equal(lock[4437].includes("node_modules/cross-spawn"), true);
});
