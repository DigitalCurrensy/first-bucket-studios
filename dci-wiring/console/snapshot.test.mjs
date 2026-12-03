import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { loadSnapshot, readSnapshot } from "./snapshot.mjs";

function fileSnapshot() {
  return JSON.parse(readFileSync(new URL("./snapshot.json", import.meta.url), "utf8"));
}

test("snapshot status is unread", () => {
  const loaded = loadSnapshot();
  assert.equal(loaded.ok, true);
  assert.equal(loaded.closed, false);
  assert.equal(loaded.status, "unread");
  assert.equal(loaded.app, "FIRST BUCKET STUDIOS");
  assert.equal(loaded.repo, "first-bucket-studios");
  assert.equal(loaded.read_only, true);
  assert.equal(Object.hasOwn(loaded, "token"), false);
  assert.equal(Object.hasOwn(loaded, "secret"), false);
});

test("missing or invented status fails closed", () => {
  const missing = readSnapshot(null);
  assert.equal(missing.ok, false);
  assert.equal(missing.closed, true);
  assert.equal(missing.status, "unread");
  const invented = readSnapshot({ ...fileSnapshot(), status: "up" });
  assert.equal(invented.ok, false);
  assert.equal(invented.closed, true);
  assert.equal(invented.status, "unread");
});

test("an extra field fails closed and is not echoed", () => {
  const sentinel = "not-a-credential";
  const dirty = { ...fileSnapshot(), token: sentinel };
  const closed = readSnapshot(dirty);
  assert.equal(closed.ok, false);
  assert.equal(closed.closed, true);
  assert.equal(closed.status, "unread");
  assert.equal(JSON.stringify(closed).includes(sentinel), false);
});
