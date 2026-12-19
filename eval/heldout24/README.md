# heldout24 — blind evaluation set

Domain: **commercial real estate property management software** (tenant billing, leases, building access, maintenance dispatch), for a fictional company.

- `pages.json` — 14 Confluence storage-XHTML decision pages, one decision each. 6 technology choices with named rejected vendors/libraries (Adyen, Temporal, Gotenberg, HID Origo, Vonage, plus the older Twilio decision), 6 further obligations/prohibitions (approval threshold, data residency, retention, emergency routing, send window, lease immutability, contractor code expiry). 1 superseded (71005, replaced by 71006), 1 proposed (71007, not enforced). 5 pages have scoped exceptions (71008, 71009, 71010, 71012, 71013, 71014). 3 pages are in Korean (71004, 71009, 71012).
- `cases.json` — 90 Jira-style tickets `{id, text, problems}`; `problems` lists bare page ids violated (empty if clean). Clean tickets include near-misses: compliant same-topic work, harmless mentions of rejected vendors, scoped exceptions, and superseded/proposed decisions.

Counts: 14 pages, 90 cases (40 conflicting, 50 clean), 25 Korean tickets.
