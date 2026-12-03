# heldout9: Terrasprout (precision agriculture) blind set

## Company
Terrasprout is a fictional farm-management SaaS: drone imagery (orthomosaics, NDVI, thermal), cellular irrigation controllers with OTA firmware, and a grain marketplace connecting growers, co-ops and buyers. Domain: agtech (new, not used in earlier sets).

## Files
- `pages.json`: 14 Confluence storage-format pages, one decision each, same shape as `eval/pages.json`.
- `cases.json`: 89 Jira tickets `{id, text, problems}`. Case ids are `t01`..`t89`; `problems` lists bare page ids (no `:rule` suffix) the ticket conflicts with. Empty means clean.

## Decisions
| Page | Kind | Decision |
|---|---|---|
| 7101 | Tech (EN) | Orthomosaics/rasters as COG in own S3 + TiTiler. Rejected Pix4D Cloud, ArcGIS Image Server, PNG/JPEG tile pyramids |
| 7102 | Tech (KO) | Controller v3 telemetry over MQTT on EMQX only. Rejected AWS IoT Core, HTTP polling. Exception: legacy v1/v2 (firmware <2.0) may keep `/legacy/poll` until 2027-06-30 |
| 7103 | Tech (EN, table) | TimescaleDB for all sensor time-series. Rejected InfluxDB, Cassandra. Caches (Redis) allowed |
| 7104 | Tech (EN, info panel) | Marketplace payments and payouts via Stripe Connect. Rejected Adyen for Platforms, PayPal Commerce, own ACH/SEPA rails |
| 7105 | Tech (KO) | Mobile app in Flutter. Rejected React Native, Xamarin/MAUI, Ionic/Capacitor. Exception: Kotlin/Swift native plugins for BLE and background location |
| 7106 | Tech (EN, Q&A) | MapLibre GL JS with self-hosted tiles is the only web map renderer. Rejected Google Maps, Mapbox GL. Non-rendering helpers (turf.js) fine |
| 7107 | Obligation (EN) | Flight plans never above 120 m (394 ft) AGL; reject, do not clamp. Exception: site waiver signed off by Compliance, max 150 m |
| 7108 | Obligation (EN) | Valve open > 4 continuous hours needs a second authorised approver. Exception: FROST programs up to 12 h with grower confirmation only |
| 7109 | Residency (KO) | EU grower data only in eu-central-1 / eu-west-1. Exception: anonymised aggregates over >= 50 farms may go to US |
| 7110 | Retention (EN) | Personal data deleted within 30 days of closure, backups within 35. Exceptions: 7-year marketplace transaction records, pre-anonymised metrics |
| 7111 | Routing (KO) | All SMS/email/push goes through notification-service; no direct Twilio/SendGrid/FCM calls from feature services |
| 7112 | Time window (EN) | Controller OTA only Tue-Thu 09:00-15:00 local. Exception: Sev1 hotfix with on-call director approval. Backend/mobile releases out of scope |
| 7113 | Superseded (EN) | Meteoryx was the mandated weather provider; superseded by ADR-026 and no longer in force |
| 7114 | Proposed (EN) | 90-day raw imagery retention; not accepted, current 12-month practice continues |

## Label assignment
Labels were assigned by hand from the decision text alone, as a careful reviewer would:
- A ticket is conflicting if it would introduce a rejected/excluded technology, break a numeric limit, skip a required approval, use a forbidden route, move data across a forbidden boundary, or act outside an allowed window, and no scoped exception applies.
- Superseded (7113) and proposed (7114) pages are never in force, so no ticket is labelled against them. Tickets touching them are clean.
- Tickets that satisfy an exception (legacy polling, FROST programs, approved waiver, Sev1 hotfix, native plugins, anonymised aggregates, 7-year tax records) are clean.
- Near-miss clean tickets mention related topics without violating anything: Redis cache vs TSDB, JPEG thumbnails vs COG storage, GeoTIFF download, UI polling vs device polling, backend/mobile Friday releases vs OTA window, exact-boundary values (4 h run, 100 m altitude), vendor swap inside notification-service, DR inside the EU.
- Deliberately subtle conflicts: 400 ft (= 121.9 m) exceeds 120 m; silently clamping altitude violates "reject, do not clamp"; sole-owner self-approval violates the second-approver rule; 90-day backup retention breaches the 35-day purge; 17:00 and Saturday 02:00 rollouts are outside the OTA window.
- One ticket carries two labels: t56 (InfluxDB Cloud in us-east-1 for German farms: 7103 and 7109). Other multi-topic tickets were written to violate only one page.

## Counts
14 pages (6 tech, 8 obligation/prohibition; 4 Korean; 1 superseded, 1 proposed; 7 with scoped exceptions). 89 tickets: 39 conflicting, 50 clean, 20 Korean (about 22%).
