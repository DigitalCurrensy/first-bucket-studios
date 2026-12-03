import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const EXPECTED_NAME = "FIRST BUCKET STUDIOS";
export const EXPECTED_REPO = "first-bucket-studios";

const HERE = dirname(fileURLToPath(import.meta.url));

export function validateListing(listing) {
  if (!listing || typeof listing !== "object") {
    throw new Error("listing required");
  }
  if (listing.name !== EXPECTED_NAME) {
    throw new Error("name mismatch");
  }
  if (listing.repo !== EXPECTED_REPO) {
    throw new Error("repo mismatch");
  }
  if (listing.price_cents !== null) {
    throw new Error("price_cents must stay null");
  }
  if (listing.price_reason !== "FOUNDER_FILL") {
    throw new Error("price_reason must be FOUNDER_FILL");
  }
  if (listing.receipt_hook !== "dci-wiring/store/receipt-hook.mjs") {
    throw new Error("receipt hook missing");
  }
  if (listing.submit !== false) {
    throw new Error("submit must stay false");
  }
  return listing;
}

export function readListing() {
  const file = join(HERE, "listing-manifest.json");
  return validateListing(JSON.parse(readFileSync(file, "utf8")));
}

export function submitListing() {
  return { submitted: false, networked: false, reason: "no submit" };
}
