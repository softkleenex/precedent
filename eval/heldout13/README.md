# heldout13: TableRush (food-delivery marketplace and restaurant POS)

Fictional company TableRush runs a diner/courier delivery marketplace and a restaurant POS (terminals, kitchen displays).

- `pages.json`: 15 Confluence storage-XHTML pages, one decision each. 5 technology choices with named rejected vendors (Adyen, MQTT/EMQX, OpenSearch, native mobile, Mapbox), 8 obligations/prohibitions (refund approval limit, EU data residency, no raw card data, PII retention, weekend deploy freeze, webhook routing, API rate limit, allergen prerequisite), 1 superseded (flat delivery fee) and 1 proposed (Temporal). 6 pages carry scoped exceptions; 4 pages are in Korean.
- `cases.json`: 92 Jira-style tickets, 41 conflicting (`problems` = bare page id) and 51 clean (`problems` = []), about 23% Korean. Clean tickets include near-misses, allowed exceptions, and tickets touching the superseded and proposed decisions.

Built blind: written without reading the checker's source, tests, previous held-out sets or results.
