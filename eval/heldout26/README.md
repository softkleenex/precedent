# heldout26

Held-out evaluation set for a fictional veterinary clinic chain (Hanbit PawCare): appointment booking, pharmacy/controlled drugs, patient records, telehealth, lab results, billing.

- `pages.json`: 14 decision pages (6 technology choices with rejected alternatives, 8 obligations/prohibitions). Includes 1 superseded (71006 -> 71007), 1 proposed (71015), 4 pages with scoped exceptions (71001, 71004, 71007, 71010, 71011, 71012), and 4 pages in Korean (71005, 71009, 71011, 71013).
- `cases.json`: 87 tickets, 39 conflicting (one with two page ids), 48 clean (near-misses: exceptions, compliant same-topic, superseded/proposed decisions), 26 in Korean.
