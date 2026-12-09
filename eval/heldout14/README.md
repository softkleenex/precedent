# heldout14: municipal permitting and city services

Fictional company: a city-services software team building permits, inspections, utility billing and public records tools.

- pages.json: 14 pages, one decision each. 6 technology choices with rejected vendors (PostgreSQL/PostGIS, Keycloak, OpenSearch, Adyen, NATS JetStream, plus the superseded RabbitMQ page), 8 obligations/prohibitions (data residency, acknowledgement window, retention, validation prerequisite, emergency routing, log PII, payment cap, plus one proposed GraphQL page). 3 pages in Korean. Scoped exceptions on residency, retention, log PII and payment cap. 71206 is superseded and 71211 is proposed.
- cases.json: Jira-style tickets. problems lists bare page ids the ticket conflicts with; clean tickets have an empty list. Clean tickets include near-misses (vendor or topic mentioned without violating, tickets within an exception, tickets about superseded/proposed decisions). About a fifth to a quarter are in Korean.
- Labelling: a ticket is conflicting only if it would introduce a rejected vendor, break a prohibition or limit, or skip a prerequisite of an accepted page. Re-adding RabbitMQ is labelled against the accepted NATS page (71205), not the superseded one.
