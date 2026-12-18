# heldout22

Blind held-out set for the decision-conflict checker.

## Company
Fictional beverage-alcohol wholesale distributor running a three-tier compliance platform: licensing, age verification, shipment routing, state excise, cold storage and retailer portals.

## Pages (pages.json, 14)
One decision per page, Confluence storage format.
- Technology choices with rejected vendors: 810201 (Persona), 810202 (AvaTax), 810203 (Samsara), 810204 (Okta, Korean), 810206 (Routific).
- Superseded: 810205 (Descartes routing, replaced by 810206; its Google Maps ban no longer applies).
- Proposed, not accepted: 810214 (no weekend deliveries).
- Obligations and prohibitions: 810207 (adult signature, Korean), 810208 (7-year retention), 810209 (US residency), 810210 (cold-chain dwell time, Korean), 810211 (spirits daily case limit), 810212 (license check within 24h), 810213 (Utah state warehouse routing).
- Scoped exceptions: 810203 (leased Sensitech loggers), 810208 (legal hold, archival allowed), 810209 (Canada pilot), 810211 (approved event orders), 810213 (beer at or below 5% ABV).

## Cases (cases.json, 89: 39 conflicting, 50 clean, 25 Korean)
Format matches eval/cases.json: `{id, text, problems}`. Case ids are q01..q89.

Labelling: a case is conflicting when it would adopt a rejected alternative, break a limit, window or prerequisite, route or store data against an accepted decision, and its `problems` holds `"<pageId>:1"`. Otherwise `problems` is `[]`. Clean cases include near misses: migrating away from a rejected vendor, staying under a limit, stricter variants, archival instead of deletion, in-scope exceptions, behaviour that only conflicts with the superseded or proposed pages, and unrelated work.
