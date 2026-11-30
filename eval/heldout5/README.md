# heldout5 — Hospital pharmacy & medication-management vendor

Blind evaluation set. Fictional vendor with four products: DoseVault (inpatient dispensing cabinets), RxPath (e-prescribing), InterAct (drug-interaction service), ScanSafe (nurse barcode scanning app).

- `pages.json`: 14 Confluence pages (ids 810101–810114), one decision each, createdAt 2026-11-25.
- `cases.json`: 93 Jira-style tickets (p001–p093). 41 conflicting (2 conflict with two pages each), 52 clean. 24 are in Korean.

## Pages
| Kind | Pages |
|---|---|
| Technology choices (rejected alternatives named) | 810101 NATS JetStream (Kafka/Confluent/MSK, RabbitMQ rejected), 810102 Kotlin native ScanSafe (Flutter, React Native rejected), 810103 PostgreSQL (MongoDB/Atlas, Oracle rejected), 810104 OpenSearch (Elasticsearch, Algolia rejected), 810105 Grafana Loki (Datadog, Splunk rejected), 810108 Keycloak (Auth0, Okta rejected) |
| Obligations / prohibitions | 810106, 810107, 810109 (deploy window 06–08 & 18–20 local), 810110 (override required fields), 810111 (no PHI in logs), 810112 (InterAct only via rx-gateway, ≤20 req/s), 810113 (offline ≤4 h, ≤500 records), 810114 (pharmacist sign-off + regression suite before release) |
| Superseded | 810106 (USB-only firmware; OTA now allowed) |
| Proposed (not accepted) | 810107 (no Friday deploys) |
| Scoped exceptions | 810104 (Algolia for public marketing/docs sites), 810109 (P1 security patch with director approval), 810110 (ED may defer witness ≤15 min, inline), 810111 (MRN in encrypted audit store), 810112 (nightly KB import job may write directly) |
| Korean pages | 810105, 810111, 810113, 810114 |

## Labeling rule
A ticket conflicts only if doing it as written would go against an accepted decision. Migrations away from rejected products, research or comparison spikes, work inside a scoped exception, work touching superseded or proposed pages, and mentions of a rejected product only in negation are labeled clean. Near-miss tickets include limits given in other units (requests per minute against a per-second limit, hours against shift lengths) and steps that are skipped without saying so.
