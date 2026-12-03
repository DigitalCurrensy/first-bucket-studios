# Y04 Lighthouse: first-bucket-studios

Lane Y04. Starts at #25 head `d49f1f74982248c6cb23a54ace0926f964514f27`.

## Tools
Same box tools as the dci-index note: Lighthouse 13.7.0 Apache-2.0, Chrome for Testing 156.0.8078.4 BSD-3-Clause, Node PATH v22.23.3, `/tmp/node24/bin/node` v24.23.0.

## Before (wave 3 JSON, not a new run)
Source: `docs/wave3/lighthouse/mobile.json` and `desktop.json`. finalUrl `http://127.0.0.1:4175/`.
- Mobile: 61/100/100/100
- Desktop: 90/100/100/100

Mobile lowest 5:
- cache-insight score 0.00 weight 0: Use efficient cache lifetimes (Est savings of 1,520 KiB)
- image-delivery-insight score 0.00 weight 0: Improve image delivery (Est savings of 669 KiB)
- label-content-name-mismatch score 0.00 weight 0: Elements with visible text labels do not have matching accessible names.
- lcp-breakdown-insight score 0.00 weight 0: LCP breakdown
- lcp-discovery-insight score 0.00 weight 0: LCP request discovery

Desktop lowest 5:
- cache-insight score 0.00 weight 0: Use efficient cache lifetimes (Est savings of 1,619 KiB)
- image-delivery-insight score 0.00 weight 0: Improve image delivery (Est savings of 829 KiB)
- label-content-name-mismatch score 0.00 weight 0: Elements with visible text labels do not have matching accessible names.
- lcp-breakdown-insight score 0.00 weight 0: LCP breakdown
- lcp-discovery-insight score 0.00 weight 0: LCP request discovery

## Budget
`lighthouse-budget.json` at the repo root. Values are the wave 3 mobile measurement (the lower performance run, mobile perf 61), rounded up to the next millisecond or kibibyte so the file is not tighter than that run. Labeled in the file: baseline, not a founder target. Desktop measured values stay in this note. The founder sets targets later.

## After
NOT RUN. No config change and no visual edit, so not remeasured. No score target was invented.

## S3b
NOT RUN. `package.json` has no `verify` script.

## Native
No `ios`, `android`, or `desktop` directory. Not built.

## QUESTION
- label-content-name-mismatch: `src/components/rip-pack.tsx:75` sets an aria-label that does not match the visible pack text. Accessibility category still scored 100. Changing the name is not a color edit, and this repo was not given an aria edit allowance. Not edited.
- unsized-images: `src/components/pack-emblem.tsx:88` img has empty alt and no width or height. Adding dimensions can change pixels. Not edited.
- lcp-discovery-insight: fetchpriority on the LCP image was not added. Not remeasured.

## Needs founder yes
Merge this draft. Any QUESTION edit. The budget file is a baseline, not a target.
