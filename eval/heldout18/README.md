# heldout18

Blind held-out set for a fictional music streaming and live-ticketing company (artist royalty payouts, event ticketing).

- `pages.json`: 14 Confluence storage-format pages, one decision each. 6 technology choices with rejected vendors (one superseded, one proposed/unapproved), 8 obligations and prohibitions (limits, time windows, prerequisites, routing, data residency, retention). 4 pages are in Korean. 5 pages have scoped exceptions.
- `cases.json`: 90 Jira tickets `{id,text,problems}`. 40 conflicting (`h01`-`h40`, problems are bare page ids, 3 touch two pages) and 50 clean (`c01`-`c50`, `problems: []`) including near-misses: exceptions honored, superseded and proposed decisions, out-of-scope vendor use, and stricter-than-required changes. About a quarter are Korean.
