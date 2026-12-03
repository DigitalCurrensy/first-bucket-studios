import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  APP_NAME,
  DEFAULT_EARN_ENABLED,
  DEFAULT_RECEIPT_ENABLED,
  REPO_NAME,
  createAppEmitter,
  earnEnabled,
  receiptEnabled,
} from "./emitter.mjs";

test("earn and receipt flags default off and write nothing", () => {
  assert.equal(DEFAULT_EARN_ENABLED, false);
  assert.equal(DEFAULT_RECEIPT_ENABLED, false);
  assert.equal(earnEnabled({}), false);
  assert.equal(receiptEnabled({}), false);
  assert.equal(earnEnabled({ DCI_EARN_ENABLED: "0" }), false);
  const emitter = createAppEmitter();
  const result = emitter.emit({ idempotency_key: "evt-1", action: "fixture.event" });
  assert.equal(result.status, "off");
  assert.equal(result.networked, false);
  assert.equal(result.chain, false);
  assert.equal(result.receipt, "off");
  assert.equal(result.effect, null);
  assert.equal(emitter.effects.length, 0);
  assert.equal(emitter.chain, false);
  assert.equal(APP_NAME, "FIRST BUCKET STUDIOS");
  assert.equal(REPO_NAME, "first-bucket-studios");
});

test("replay keeps one effect and does not touch a chain", () => {
  const seen = { n: 0 };
  const prior = globalThis.fetch;
  globalThis.fetch = () => {
    seen.n += 1;
    throw new Error("network");
  };
  try {
    const emitter = createAppEmitter({ env: { DCI_EARN_ENABLED: "1" } });
    const first = emitter.emit({ idempotency_key: "evt-1", action: "fixture.event" });
    const second = emitter.emit({ idempotency_key: "evt-1", action: "fixture.event" });
    assert.equal(first.status, "ok");
    assert.equal(second.status, "replay");
    assert.equal(second.reason, "one effect");
    assert.equal(emitter.effects.length, 1);
    assert.equal(first.effect, second.effect);
    assert.equal(first.effect.chain, false);
    assert.equal(first.effect.ledger, "local");
    assert.equal(first.effect.receipt, "off");
    assert.equal(first.effect.app, "FIRST BUCKET STUDIOS");
    assert.equal(emitter.networked, false);
    assert.equal(seen.n, 0);
  } finally {
    globalThis.fetch = prior;
  }
});

test("emitter source has no chain client", () => {
  const src = readFileSync(new URL("./emitter.mjs", import.meta.url), "utf8");
  assert.equal(src.includes("fetch("), false);
  assert.equal(src.includes("https:"), false);
  assert.equal(src.includes("http:"), false);
  assert.equal(src.includes("jsonrpc"), false);
});
