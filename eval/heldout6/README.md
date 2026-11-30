# heldout4: Harborline Logistics (cold-chain warehousing and freight)

A held-out evaluation set for a fictional cold-chain logistics company.

- `pages.json`: 14 Confluence storage-format pages, one decision each (same shape as `eval/pages.json`). About 40% are technology choices with rejected alternatives (OR-Tools routing, TimescaleDB, RabbitMQ, native Kotlin scanner app, plus one superseded ADR and one proposed, unaccepted ADR). The rest are obligations and prohibitions in varied phrasings (alert paging, GPS retention, export delivery, egress proxy, dangerous goods, deploy freeze, partner auth, secrets). Five pages carry scoped exceptions. Three pages (ADR-003, GPS retention, egress proxy) are in Korean.
- `cases.json`: Jira-style tickets `{id, text, problems}`. `problems` lists bare page ids whose decision is violated; clean tickets have `[]`. Conflicts use paraphrase and indirect wording. Clean tickets include hard negatives: related vendors or topics, compliance with exceptions, and tickets touching the superseded or proposed decisions. Roughly 20% of tickets are in Korean.
