# heldout15: Lexivault Legal Systems (legal tech / e-discovery)

Fictional e-discovery and document management vendor. 14 Confluence pages, one decision each.

- Technology choices (rejected vendors named): 71001 OpenSearch (not Elasticsearch/Solr), 71002 Tesseract (not ABBYY/Google Cloud Vision), 71003 RabbitMQ (not Pulsar/ActiveMQ), 71004 MinIO (not Ceph/Azure Blob, Korean), 71005 Keycloak (not Auth0/Okta).
- Obligations/prohibitions: 71008 two-person approval for privileged exports, 71009 EU data stays in Frankfurt (Korean; carve-out for anonymized telemetry), 71010 seven-year closed-matter retention (carve-out for 24h upload scratch files), 71011 50,000-document export cap, 71012 no Friday prod deploys (carve-out for CISO-approved security hotfix), 71013 share links max 72h (Korean; carve-out for public court docket copies), 71014 privileged excerpts only via Cleared-Support queue.
- 71006 is Superseded (Memcached, Redis ban) and 71007 is Proposed (gRPC only): neither may produce conflicts.

Cases: 89 tickets (40 conflicting, 49 clean, 22 in Korean). `problems` holds bare page ids. A ticket conflicts only if it adopts a rejected tool or does something a policy forbids. Mentions of rejected tools without adopting them, uses inside carve-outs, compliant variants, and anything touching the superseded/proposed pages are clean.
