import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  DEFAULT_PAY_ENABLED,
  FEE_ORDER,
  PAY_FLAG,
  PAYMENT_INTENTS_ROUTE,
  createPayAdapter,
  loadPayFixture,
  payEnabled,
  quoteCents,
  refuseLiveKey,
} from "./payment-intents.mjs";

test("10000 cents becomes 9800 then 9650", () => {
  const fixture = loadPayFixture();
  const quote = quoteCents(10000);
  assert.equal(fixture.gross_cents, 10000);
  assert.equal(fixture.after_store_cents, 9800);
  assert.equal(fixture.after_pay_cents, 9650);
  assert.equal(quote.gross_cents, 10000);
  assert.equal(quote.after_store_cents, 9800);
  assert.equal(quote.after_pay_cents, 9650);
  assert.equal(quote.store_fee_cents, 200);
  assert.equal(quote.pay_fee_cents, 150);
  assert.equal(quote.fee_order, FEE_ORDER);
  assert.equal(quote.fee_order, "FOUNDER_FILL");
  assert.equal(Number.isSafeInteger(quote.after_pay_cents), true);
  assert.equal(fixture.app, "FIRST BUCKET STUDIOS");
});

test("DCI_PAY_ENABLED defaults off and does not store an intent", () => {
  assert.equal(DEFAULT_PAY_ENABLED, false);
  assert.equal(payEnabled({}), false);
  assert.equal(payEnabled({ [PAY_FLAG]: "0" }), false);
  assert.equal(payEnabled({ [PAY_FLAG]: "1" }), true);
  const adapter = createPayAdapter();
  const created = adapter.createPaymentIntent({
    amount_cents: 10000,
    currency: "usd",
    idempotency_key: "sale-10000",
  });
  assert.equal(created.status, "off");
  assert.equal(created.networked, false);
  assert.equal(created.payment_intent, null);
  assert.equal(created.route, PAYMENT_INTENTS_ROUTE);
  assert.equal(adapter.size(), 0);
  assert.equal(adapter.requestPayout().status, "rail_off");
});

test("idempotency key replays one local intent and a conflict does not replace it", () => {
  const seen = { n: 0 };
  const prior = globalThis.fetch;
  globalThis.fetch = () => {
    seen.n += 1;
    throw new Error("network");
  };
  try {
    const adapter = createPayAdapter({
      env: { [PAY_FLAG]: "1" },
      clock: () => "1970-01-01T00:00:00.000Z",
    });
    const first = adapter.createPaymentIntent({
      amount_cents: 10000,
      currency: "usd",
      idempotency_key: "sale-10000",
    });
    const second = adapter.createPaymentIntent({
      amount_cents: 10000,
      currency: "usd",
      idempotency_key: "sale-10000",
    });
    const clash = adapter.createPaymentIntent({
      amount_cents: 100,
      currency: "usd",
      idempotency_key: "sale-10000",
    });
    assert.equal(first.status, "ok");
    assert.equal(first.replay, false);
    assert.equal(first.networked, false);
    assert.equal(first.payment_intent.route, "POST /v1/payment_intents");
    assert.equal(first.payment_intent.idempotency_header, "Idempotency-Key");
    assert.equal(first.payment_intent.fees.after_store_cents, 9800);
    assert.equal(first.payment_intent.fees.after_pay_cents, 9650);
    assert.equal(second.replay, true);
    assert.equal(second.payment_intent.id, first.payment_intent.id);
    assert.equal(clash.status, "error");
    assert.equal(clash.error, "idempotency_conflict");
    assert.equal(adapter.size(), 1);
    assert.equal(seen.n, 0);
  } finally {
    globalThis.fetch = prior;
  }
});

test("payout returns rail_off even when the pay flag is on", () => {
  const adapter = createPayAdapter({ env: { [PAY_FLAG]: "1" } });
  const payout = adapter.requestPayout({ amount_cents: 10000 });
  assert.deepEqual(payout, {
    status: "rail_off",
    networked: false,
    payout: null,
    reason: "payout rail is off",
  });
  assert.equal(adapter.size(), 0);
});

test("a live secret prefix is refused and is not stored in source", () => {
  const prefix = "sk_" + "live_";
  const sample = prefix + "refused";
  const result = refuseLiveKey(sample);
  assert.equal(result.refused, true);
  assert.equal(JSON.stringify(result).includes(sample), false);
  const src = readFileSync(new URL("./payment-intents.mjs", import.meta.url), "utf8");
  assert.equal(src.includes(prefix), false);
  assert.equal(src.includes("fetch("), false);
  assert.equal(src.includes("https:"), false);
  assert.equal(src.includes("http:"), false);
});

test("better-auth stays in place", () => {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  assert.equal(typeof pkg.dependencies["better-auth"], "string");
  const client = readFileSync(join(root, "src", "lib", "auth", "client.ts"), "utf8");
  assert.equal(client.includes("better-auth"), true);
});
