# heldout21

Blind held-out set for the decision-conflict checker. Fictional company: an EV public charging network operator (charge-point hardware, roaming, billing, driver app, grid/energy management, field service).

- pages.json: 14 pages, one decision each (6 technology choices with rejected vendors, 8 obligations/prohibitions). Includes 1 superseded (71092), 1 proposed (71099), 4 with scoped exceptions (71033, 71055, 71061, 71068), 4 in Korean (71048, 71061, 71074, 71086).
- cases.json: 91 tickets (40 conflicting, 51 clean, 22 Korean). Clean tickets include same-topic non-conflicts, exception-satisfying tickets, and tickets touching the superseded/proposed pages. `problems` lists bare page ids.
