# heldout12: Aurelia Grid Renewables

Fictional operator of wind and solar farms (212 turbines, about 1,900 inverters, EU and Korea) with a grid-dispatch control room, asset monitoring and an energy-trading back-office.

## Pages (pages.json, 14, one decision each; 4 in Korean)
- Technology choices with rejected alternatives: 710201 TimescaleDB, 710215 MQTT/EMQX (exception: Atacama pilot sites may use IoT Core), 710233 MLflow+BentoML (ko), 710275 Keycloak SSO (ko).
- Superseded: 710248 (Airflow, superseded by Temporal). Proposed: 710260 (Rust gateway firmware, not approved). Tickets touching these must not be flagged.
- Obligations/prohibitions: 710301 two-person approval above 50 MW (exception: automatic FFR), 710318 Korean data residency (ko; exception: anonymised aggregates), 710334 day-ahead bid cut-off, 710350 7-year trade record retention, 710366 turbine reset limits (ko; exception: inverters under 1 MW), 710382 critical alarm routing (exception: staging/test), 710399 backfill window and TSO rate limit (two rules), 710415 OT remote access (break-glass exception).

## Cases (cases.json, 95: 40 conflicting, 55 clean, 23 Korean)
- Case ids are h01..h95. The page id appears only in `problems`.
- `problems` is a list of `<pageId>:<n>`, where n is the numbered rule within the page (1 for single-rule pages; 710399 has 1 = backfill window, 2 = TSO rate limit). Clean tickets have `[]`.
- Clean tickets include related-topic tickets, tickets covered by exceptions, and tickets touching superseded or proposed pages.
