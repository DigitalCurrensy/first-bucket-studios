export function describeReceiptHook(listing) {
  return {
    hook: "receipt",
    name: listing.name,
    price_cents: null,
    price_reason: "FOUNDER_FILL",
    sends: false,
  };
}
