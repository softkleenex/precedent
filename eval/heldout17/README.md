# heldout17

Held-out evaluation set for a fictional veterinary clinic chain and pet health platform (appointments, pharmacy, lab results, pet insurance integrations).

- `pages.json`: 14 Confluence storage-format decision pages, one decision each. 6 are technology choices naming rejected vendors (820001-820004, plus the superseded 820013 and proposed 820014); 8 are obligations/prohibitions (limits, time windows, prerequisites, routing, residency, retention, logging). 820013 is superseded, 820014 is proposed (not accepted). Scoped exceptions are in 820005, 820007, 820009, 820010 and 820011. Pages 820003, 820006, 820008 and 820011 are in Korean.
- `cases.json`: 90 Jira-style tickets `{id,text,problems}`. `problems` lists bare page ids that the ticket violates. 40 conflicting, 50 clean (near-misses that mention the topic but comply, tickets touching the superseded/proposed decisions, tickets using scoped exceptions, and 8 unrelated). About a quarter are in Korean.

Construction: hand-written, balanced at roughly 3-4 conflicting and 3 clean tickets per accepted decision. Ticket phrasing is varied (direct proposals, cost or speed justifications, partner requirements, temporary debugging requests).
