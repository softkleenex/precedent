# heldout4

Blind evaluation set for a deterministic decision-conflict checker. Domain: property and casualty insurance claims (fictional carrier).

- `pages.json`: 14 Confluence storage-format pages, one decision each (6 tech choices naming rejected vendors, 8 obligations/prohibitions). Includes 1 superseded (710206), 1 proposed (710214), 5 decisions with scoped exceptions (710204, 710208, 710209, 710210, 710212) and 4 Korean pages.
- `cases.json`: Jira-style tickets `{id,text,problems}`; `problems` lists conflicting page ids (empty = clean). Includes near-misses: migrating away from rejected vendors, comparison spikes, in-scope exceptions, superseded/proposed decisions, and unrelated domain work. About a quarter are Korean.
