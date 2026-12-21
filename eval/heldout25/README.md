# heldout25 — blind evaluation set

Domain: municipal water utility software (smart metering, billing, leak detection, field-crew dispatch, regulatory reporting). Fictional company.

- pages.json: 14 Confluence storage-XHTML pages (ids 75001..75014), one decision each. 6 technology choices with named rejected vendors/libraries, 8 obligations/prohibitions (approval prerequisites, retention, data residency, alert routing, time windows, notice periods). Includes 1 superseded page (75005, superseded by 75006), 1 proposed page (75013, not enforced), 4 scoped exceptions (75008, 75009, 75012, 75014), and 4 Korean pages (75003, 75009, 75011, 75014).
- cases.json: 90 Jira tickets (h001..h090), 40 conflicting and 50 clean, 23 in Korean. `problems` lists bare page ids violated. Clean tickets include near-misses: compliant same-topic work, harmless mentions of rejected vendors, scoped exceptions, and tickets touching the superseded/proposed decisions.
