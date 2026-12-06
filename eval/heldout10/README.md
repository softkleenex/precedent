# heldout10 - blind evaluation set

**Company:** Skyhangar Systems (fictional), maker of HangarLine, an aircraft maintenance / MRO (Part-145) software suite.
**Domain:** Airline and aircraft maintenance software.

## Pages (one decision each)
| id | decision |
|---|---|
| 910101 | Engine telemetry in TimescaleDB; no InfluxDB or Prometheus-as-store (tech) |
| 910102 | (ko) Internal event bus is RabbitMQ; no Kafka/ActiveMQ (tech) |
| 910103 | Self-hosted Keycloak for login; no Auth0/Okta/Firebase Auth as primary (tech) |
| 910104 | Release certificate PDFs via Apache PDFBox; no iText/Aspose (tech) |
| 910105 | SUPERSEDED: Couchbase Mobile for tablet sync, no custom sync code |
| 910106 | Tablet storage is SQLCipher + in-house sync; no Realm/Firestore/Couchbase (tech, supersedes 910105) |
| 910107 | PROPOSED (not binding): four-eyes review for AD compliance edits |
| 910108 | (ko) EU customer maintenance records stay in eu-central-1; exception: anonymised aggregates may go to us-east-1 |
| 910109 | Released work orders retained 7 years, no hard delete; exception: never-released drafts purgeable after 90 days |
| 910110 | Bulk parts import max 500 items/request, 60 req/min/tenant; exception: approved Migration Tool onboarding up to 5,000 |
| 910111 | (ko) No flightline-api prod deploys Mon-Fri 04:00-09:00 UTC; exception: Sev-1 hotfix with director approval |
| 910112 | LLP calculator changes need Quality Manager approval plus 200-case regression suite |
| 910113 | Airworthiness-related customer reports go to SAFE within 1h; not general support/public backlog |
| 910114 | (ko) No PII in logs or third-party SaaS error trackers |

## Labels
Written independently of any tool output. A ticket is labelled `<pageId>:1` only if carrying out what it proposes would violate an accepted decision. Clean tickets are: compliant same-topic work, covered by a stated exception or out-of-scope clause, targeting the superseded (910105) or proposed (910107) decision, or unrelated. Tickets that use Realm/Couchbase conflict with 910106, not 910105.
