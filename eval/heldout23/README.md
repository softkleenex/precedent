# heldout23

Held-out set for a fictional aircraft MRO software company (hangar task cards, certificates of release, AOG desk).

- `pages.json`: 14 Confluence storage-format decision pages (6 technology choices with rejected alternatives, 8 obligations or prohibitions). Includes 1 superseded (812050), 1 proposed (812112), 5 pages with scoped exceptions (812035, 812068, 812075, 812090, 812097) and 4 Korean pages (812027, 812042, 812083, 812097).
- `cases.json`: 96 ticket texts, `{id,text,problems,relates}`. `problems` is `["<pageId>:1"]` for a conflict and `[]` for a clean case. `relates` is the bare page id the ticket concerns (null if unrelated). Clean cases include exception-covered, superseded, proposed and near-miss tickets. About 25% are Korean.
