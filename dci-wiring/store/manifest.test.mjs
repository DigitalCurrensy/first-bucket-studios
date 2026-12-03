import assert from "node:assert/strict";
import { test } from "node:test";
import { describeReceiptHook } from "./receipt-hook.mjs";
import { readListing, submitListing, validateListing } from "./manifest.mjs";

test("manifest name, null price, and no submit", () => {
  const listing = readListing();
  assert.equal(listing.name, "FIRST BUCKET STUDIOS");
  assert.equal(listing.repo, "first-bucket-studios");
  assert.equal(listing.price_cents, null);
  assert.equal(listing.price_reason, "FOUNDER_FILL");
  assert.equal(listing.receipt_hook, "dci-wiring/store/receipt-hook.mjs");
  assert.equal(listing.submit, false);
  const hook = describeReceiptHook(listing);
  assert.equal(hook.sends, false);
  assert.equal(hook.price_cents, null);
  assert.deepEqual(submitListing({ submit: true }), {
    submitted: false,
    networked: false,
    reason: "no submit",
  });
  assert.equal(readListing().submit, false);
});

test("a filled price is refused", () => {
  const listing = readListing();
  assert.throws(() => validateListing({ ...listing, price_cents: 10000 }), /price_cents must stay null/);
  assert.throws(() => validateListing({ ...listing, submit: true }), /submit must stay false/);
});
