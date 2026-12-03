# heldout8

Blind evaluation set for the deterministic conflict checker. Fictional company: a legal-tech document management / e-discovery SaaS.

- `pages.json`: 14 Confluence storage-XHTML pages, one decision each (6 tech choices with rejected vendors, 8 obligations/prohibitions covering limits, time windows, prerequisites, routing, residency and retention). Includes 1 superseded decision (70105, replaced by 70106), 1 proposed decision (70114), 4 decisions with scoped exceptions (70104, 70108, 70109, 70110 carve-out) and 4 Korean pages (70102, 70104, 70108, 70111). Page structure varies (ADR, meeting notes, FAQ, table, policy).
- `cases.json`: 95 tickets, `{id,text,problems}`; `problems` holds bare page ids. 40 conflicting, 55 clean (near-misses, migrate-away tickets, applicable exceptions, superseded/proposed topics). 22 are Korean.

Written without reading the checker, its tests, or other eval sets.
