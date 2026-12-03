import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const PAY_FLAG = "DCI_PAY_ENABLED";
export const DEFAULT_PAY_ENABLED = false;
export const PAYMENT_INTENTS_ROUTE = "POST /v1/payment_intents";
export const IDEMPOTENCY_HEADER = "Idempotency-Key";
export const STORE_FEE_BPS = 200;
export const PAY_FEE_BPS = 150;
export const FEE_ORDER = "FOUNDER_FILL";

const HERE = dirname(fileURLToPath(import.meta.url));

export function payEnabled(env = {}) {
  const raw = env[PAY_FLAG];
  return raw === "1" || raw === "true";
}

export function loadPayFixture() {
  const file = join(HERE, "fixtures", "payment-intent.json");
  return JSON.parse(readFileSync(file, "utf8"));
}

export function quoteCents(grossCents) {
  if (!Number.isSafeInteger(grossCents) || grossCents < 0) {
    throw new Error("gross cents must be a non-negative integer");
  }
  const storeFeeCents = Math.floor((grossCents * STORE_FEE_BPS) / 10000);
  const afterStoreCents = grossCents - storeFeeCents;
  const payFeeCents = Math.floor((grossCents * PAY_FEE_BPS) / 10000);
  const afterPayCents = afterStoreCents - payFeeCents;
  return {
    gross_cents: grossCents,
    fee_order: FEE_ORDER,
    store_fee_bps: STORE_FEE_BPS,
    pay_fee_bps: PAY_FEE_BPS,
    store_fee_cents: storeFeeCents,
    after_store_cents: afterStoreCents,
    pay_fee_cents: payFeeCents,
    after_pay_cents: afterPayCents,
  };
}

export function refuseLiveKey(key) {
  const livePrefix = "sk_" + "live_";
  if (typeof key === "string" && key.startsWith(livePrefix)) {
    return { refused: true, networked: false, reason: "live key refused" };
  }
  return { refused: false, networked: false };
}

export function createPayAdapter(options = {}) {
  const env = options.env || {};
  const clock = options.clock || (() => "1970-01-01T00:00:00.000Z");
  const intents = new Map();
  let seq = 0;

  function createPaymentIntent(input) {
    if (!payEnabled(env)) {
      return {
        status: "off",
        flag: PAY_FLAG,
        default_enabled: DEFAULT_PAY_ENABLED,
        networked: false,
        route: PAYMENT_INTENTS_ROUTE,
        payment_intent: null,
        reason: "DCI_PAY_ENABLED default off",
      };
    }
    const body = input || {};
    const key = body.idempotency_key;
    if (typeof key !== "string" || key.length < 1 || key.length > 128) {
      return { status: "error", networked: false, error: "idempotency_key_required" };
    }
    if (!Number.isSafeInteger(body.amount_cents) || body.amount_cents <= 0) {
      return { status: "error", networked: false, error: "invalid_amount" };
    }
    if (body.currency !== "usd") {
      return { status: "error", networked: false, error: "invalid_currency" };
    }
    const existing = intents.get(key);
    if (existing) {
      if (existing.amount_cents !== body.amount_cents || existing.currency !== body.currency) {
        return {
          status: "error",
          networked: false,
          error: "idempotency_conflict",
          payment_intent: null,
        };
      }
      return { status: "ok", networked: false, replay: true, payment_intent: existing };
    }
    seq += 1;
    const paymentIntent = {
      id: "pi_local_" + String(seq),
      object: "payment_intent",
      route: PAYMENT_INTENTS_ROUTE,
      idempotency_header: IDEMPOTENCY_HEADER,
      idempotency_key: key,
      amount_cents: body.amount_cents,
      currency: body.currency,
      status: "requires_payment_method",
      fees: quoteCents(body.amount_cents),
      created_at: clock(),
      test: true,
    };
    intents.set(key, paymentIntent);
    return { status: "ok", networked: false, replay: false, payment_intent: paymentIntent };
  }

  function requestPayout() {
    return {
      status: "rail_off",
      networked: false,
      payout: null,
      reason: "payout rail is off",
    };
  }

  return {
    flag: PAY_FLAG,
    enabled: payEnabled(env),
    networked: false,
    route: PAYMENT_INTENTS_ROUTE,
    app: "FIRST BUCKET STUDIOS",
    size: () => intents.size,
    createPaymentIntent,
    requestPayout,
  };
}
