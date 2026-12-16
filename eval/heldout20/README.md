# heldout20: Skyline Ground Systems

Fictional company: Skyline Ground Systems, a satellite ground-station operator and Earth-observation imagery delivery provider.
Domain: antenna pass scheduling, downlink frame processing, imagery archive and customer delivery.

| Page id | Decision |
|---|---|
| 71204 | Pass scheduling uses OR-Tools CP-SAT; Gurobi and greedy heuristics rejected |
| 71310 | Imagery archive/delivery as COG on S3; JPEG2000 and Zarr rejected |
| 71422 | (KO) Telemetry in TimescaleDB; InfluxDB and Prometheus rejected for long-term storage |
| 71533 | Orbit propagation with sgp4/Skyfield; STK Components and GMAT rejected |
| 71647 | (KO) Customer catalog via STAC API; custom catalog API and OGC WCS rejected |
| 71758 | Frame distribution on NATS JetStream; RabbitMQ and Kafka rejected |
| 71861 | Raw frames retained at least 30 days; shortening needs Mission Assurance approval |
| 71972 | EU-sovereign tenant data processed/stored only in eu-central-1 (exception: thumbnails <=256 px on CDN) |
| 72085 | (KO) Telecommands need two distinct approvers (exception: pre-registered time sync) |
| 72196 | ACU deploys only Tuesday 02:00-04:00 UTC and not during passes (exception: emergency security patch with director approval) |
| 72307 | Presigned download URLs expire within 24 h (exception: Archive plan with addendum, up to 7 days) |
| 72418 | (KO) Export-control approval and masking for <=0.5 m imagery to non-Korean customers (exception: domestic government, >=1 m) |
| 72529 | SUPERSEDED: on-prem-only raw frame processing (no conflicts count) |
| 72640 | PROPOSED: deliver products within 3 h of downlink (no conflicts count) |

## Counts
- Pages: 14 (3 or more Korean: 4; 1 superseded; 1 proposed; 5 with scoped exceptions)
- Tickets: 92 (39 conflicting, 53 clean; 17 Korean)
- Problem labels use bare page ids.
