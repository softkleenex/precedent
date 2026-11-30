# heldout7

Held-out evaluation set for a fictional telecom operator's billing and customer-care platform.

- `pages.json`: 15 decision-record pages in Confluence storage format. 6 are technology choices with named rejected alternatives, 7 are obligations or prohibitions (limits, time windows, approvals, routing, residency, retention), 1 is superseded (710006) and 1 is proposed only (710014). 5 pages carry scoped exceptions (710008, 710009, 710010, 710011, 710015). 3 pages are in Korean (710004, 710009, 710012).
- `cases.json`: 91 Jira-style tickets as `{id, text, problems}`. `problems` lists bare page ids violated. 40 are conflicts (3 cite two pages) and 51 are clean, including near misses such as rejected vendors mentioned harmlessly, limits respected, in-exception work, and tickets touching the superseded or proposed decisions. About 30% are in Korean.
