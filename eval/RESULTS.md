# Evaluation results

## Held-out evaluation: the honest numbers
A benchmark written by the person who writes the rules mostly measures fit. So every reported number below comes from a **frozen held-out set**: a separate agent that never saw the rule code wrote Confluence pages (ADRs, meeting notes, handbook pages, some in Korean) for a fictional company in a new domain plus labelled tickets. We recorded the set's checksums, froze the code, and scored it **once**. After that the set becomes development data and the next version is measured on a new one.

| Frozen set (scored once) | earlier versions (deployed then) | **v2.7 (current)** |
|---|---|---|
| **v10: aircraft maintenance software, 94 tickets, 14 pages** | — (candidate rules: same P 0.583 / R 0.175, not shipped) | **P 0.583 / R 0.175 (F1 0.27)** |
| **v9: precision agriculture, 89 tickets, 14 pages** | — (candidate rules: same P 0.611 / R 0.275, not shipped) | **P 0.611 / R 0.275 (F1 0.38)** |
| **v8: legal-tech e-discovery, 95 tickets, 14 pages** | — (candidate rules: same P 0.750 / R 0.140, not shipped) | **P 0.750 / R 0.140 (F1 0.24)** |
| **v7: telecom billing & customer care, 91 tickets, 15 pages** | — (v8 candidate: P 0.840 / R 0.488, not shipped) | **P 0.952 / R 0.465 (F1 0.63)** |
| **v6: cold-chain logistics, 89 tickets, 14 pages** | v2.5 / v2.6: P 0.882 / R 0.375 | **P 0.882 / R 0.375 (F1 0.53)** — no change |
| **v5: hospital pharmacy software, 93 tickets, 14 pages** | v2.6: P 0.786 / R 0.512 (F1 0.62) | **P 0.793 / R 0.535 (F1 0.64)** |
| v4: P&C insurance claims, 89 tickets, 14 pages | v2.5 / v2.6: P 0.909 / R 0.227 | (now development data: P 1.000 / R 0.773) |
| v3: travel booking, 90 tickets, 15 pages | v2.2: P 1.000 / R 0.022; v2.5: P 0.720 / R 0.391 | (now development data: P 1.000 / R 0.435) |
| v2: university LMS, 90 tickets, 15 pages | v2.2: P 0.786 / R 0.250; v2.4: P 0.882 / R 0.341 | (now development data) |
| v1: home health, 80 tickets, 12 pages | v2.2: P 0.583 / R 0.184; v2.3: P 0.833 / R 0.395 | (now development data) |

Reproduce: `node eval/run_heldout.mjs eval/heldout5` and `eval/heldout6`. Across the two newest unseen sets (182 tickets) v2.7 averages **precision ≈0.83, recall ≈0.46**.

### Held-out v5 (hospital pharmacy) and v2.7
`eval/heldout5`: 14 pages, 93 tickets (41 conflicting, 24 in Korean), written by a separate agent that was told not to read `src/`, `test/` or any earlier eval data; sha256 recorded before anyone looked at it. Both the shipped v2.6 and the v2.7 candidate (tuned on development data only, code frozen first) were scored once: **v2.6 P 0.786 / R 0.512 → v2.7 P 0.793 / R 0.535**. A small gain on unseen data; the larger gains below are on development data, where they were tuned. heldout5 is development data from now on.

**What changed in v2.7 (general mechanisms):** options rejected together in a list ("Azure Blob Storage and Google Cloud Storage were considered and rejected", "evaluated Camunda 8 and AWS Step Functions and chose neither", "A와 B는 검토 후 기각"); minimum retention ("retained for a minimum of seven years" is broken by deleting sooner, not by staging cleanup); "do not X until Y" prerequisites broken by doing Y afterwards; Korean residency rules ("서울 리전(ap-northeast-2)에만") scoped to that country's data; sinks after "never be written to …"; an external-LLM concept; Oracle / SQL Server / Camunda / Step Functions in the catalogue. On the insurance set (now development data) recall went 0.227 → 0.773 at precision 1.000.

### Held-out v4 (insurance claims)
`eval/heldout4`: 14 pages, 89 tickets, written by a separate agent that did not read `src/`, `test/` or earlier eval data (sha256 recorded before first look). Scored once with the shipped v2.5 rules: **P 0.909 / R 0.227 / F1 0.364** (tp 10, fp 1, fn 34). A rules candidate (exception sections, freeze-window edge hours, housekeeping verbs, decommission verbs; kept on branch `rules-candidate-*`, not merged here) was tuned on development data only and scored once on this set: **identical, P 0.909 / R 0.227 / F1 0.364**, so it did not beat v2.5 on this set. Because it was never worse on any set and removed every false positive on the previous held-out set (v3: precision 0.720 → 1.000, recall 0.391 → 0.435), it was shipped afterwards as **v2.6**; the held-out number reported for v2.6 is still the identical v4 score above. heldout4 is development data from now on. Reproduce: `node eval/run_heldout.mjs eval/heldout4`.

Development data (tuned on, shown only to make regressions visible): 9 sets / 741 tickets in nine domains (fintech, home health, university LMS, IoT, e-commerce, B2B analytics, game backend, travel booking, insurance claims). v2.7 holds **precision 1.000 on all nine**, recall 0.44–0.98 — `sh eval/run_all_dev.sh`.

**What changed in v2.5 (all general mechanisms, no per-ticket rules):** numeric limits ("timeouts cannot exceed 60 s", "kept no longer than 30 days", Korean units), freeze windows ("between Friday 18:00 and Monday 10:00"), routing rules ("SMS only through notify-svc; never Twilio directly"), region rules ("only in eu-west-1"), skipped prerequisites ("load test can follow next sprint"), page-defined terms ("PHI here means name, address, phone …", parenthetical and dash lists), disjunctive sinks ("logs, traces or analytics"), noun prohibitions ("No direct access (psql, DB console) …"), conditional prohibitions ("without prior notice" — a deferred notice does not comply), a Korean↔English engineering glossary, direction (importing a CSV is not exporting), and a larger technology catalogue (payments, search, storage, CDN, schedulers, maps).

**What this means.** Explicit technology choices, rejected vendors and well-formed rules are caught with quotes on both sides. On an unseen company, roughly 6 in 10 conflicts still need judgement — mostly rules about timing ("only after the return window closes"), indirect actions ("bulk UPDATE instead of the service") and implied data. That is the design boundary: every check also returns the **related decisions** it could not judge, and the calling agent (Claude Code, Cursor, Rovo) reads them. Precision on unseen data has been 0.7–0.9, so Jira auto-comments quote both sides and say *why*, which makes a wrong flag cheap to dismiss.

## Shipped pipeline: deterministic, zero AI cost (original dev benchmark)
Precedent ships **without any LLM calls**. Extraction reads the structure teams already use for ADRs and meeting notes (`src/lib/parse.js`); checks combine explicit rejections with a small technology-category knowledge base (`src/lib/rules.js`, `src/lib/tech.js`). Deeper judgement is delegated to the agent that is already in the loop — Claude Code, Cursor or Rovo — through the MCP/Rovo tools, which return the flagged conflicts **and** the related decisions to reason about.

Run it yourself, free and offline:
```bash
node eval/run_rules.mjs --verbose
```

### Conflict check — 69 labelled work items, 19 decisions
Decisions: 7 parsed from the live Confluence ADRs/meeting notes (`eval/pages.json`) + 12 distractors.
Cases: obvious conflicts, paraphrases (Amazon MSK ⇒ Kafka, Couchbase ⇒ document DB, Apollo ⇒ GraphQL, Firebase Auth ⇒ Auth0 category), negations, conflicts buried in long chore tickets, scoped exceptions (internal tools, JSONB), research spikes, migrations away from rejected tools, superseded decisions, multi-decision conflicts, and 7 Korean tickets against English decisions.

| Pipeline | Precision | Recall | F1 | Cost per check |
|---|---|---|---|---|
| Rules v1 | 0.969 | 0.721 | 0.827 | $0 |
| **Rules v2 (shipped)** — sentence split fix, negated-partner exception, Korean aliases, prohibition clauses | **1.000** | **0.814** | **0.897** | **$0** |

Zero false alarms. The 8 remaining misses are obligation-style rules that keywords can't judge ("every money-moving endpoint must require an Idempotency-Key", "PII must never be written to logs", "ledger PRs need two approvals") — exactly the cases handed to the calling agent as *related decisions*.

### End-to-end with Claude Code (MCP)
Prompt: *"Store transaction history in MongoDB so we can keep arbitrary fields without migrations."*
`check-plan` → **STOP** quoting ADR-001. Claude Code wrote no code, cited the ADR and its URL, also applied the related meeting-notes decision ("new features go into the existing ledger service"), and proposed a JSONB column — the alternative the same ADR allows. Transcript: `../demo_run2.jsonl`.

## What we tried first: LLM extraction and checking (Forge LLMs)
Before shipping, the same 69 cases were run through an LLM pipeline (Forge LLMs, quote-verified structured output) on the deployed app:

| Model | Precision | Recall | F1 |
|---|---|---|---|
| Haiku 5.5 (baseline prompt, 45 cases) | 0.875 | 1.000 | 0.933 |
| Haiku 5.5 (scope-aware prompt) | 0.962 | 0.992 | 0.977 |
| Sonnet 5.5 | 1.000 | 0.984 | 0.992 |
| Opus 5.5 | 1.000 | 0.984 | 0.992 |

LLMs catch the obligation-style cases rules miss, but every check is billed to the app developer, Atlassian AI moderation refuses some tickets (personal data), and per-tenant token limits apply. Since every Precedent surface that matters for agents already has an LLM on the calling side, we moved judgement there and kept the app free to run. The biggest lesson carried over: **scope beats model size** — extracting each decision's exceptions and revisit conditions fixed more false alarms than switching to a larger model.

**Cycle heldout6 (cold-chain logistics, 89 tickets, 14 pages) — measurement only.** Scored once on the v2.7 rules: **P 0.882 / R 0.375 / F1 0.526** (15 TP, 2 FP, 25 FN). The set was written by a subagent that never saw the code; checksums were recorded before it was read (originally named heldout4/heldout5; renamed because other cycles took those names). Scored identically (F1 0.526) on the v2.5 and v2.6 rules. No rule changes ship with this measurement. heldout6 is development data from now on.

**Cycle heldout7 (telecom operator billing and customer care, 91 tickets, 15 pages) — measurement only.** Scored once on the v2.7 rules: **P 0.952 / R 0.465 / F1 0.625** (20 TP, 1 FP, 23 FN). The set was written by a subagent that never saw the code; checksums were recorded before it was read and verified before the second measurement. A candidate rule set (v8: calendar and clock-time freeze windows, count/rate ceilings, "only through the gateway" bypass, "never without X", "stored only in X", and a fallback that turns a policy page with no Decision heading into a decision) was tuned on development data only. It lifted heldout5 (F1 0.639 to 0.897) and heldout6 (0.526 to 0.667) with precision 1.000 on every development set, but scored **P 0.840 / R 0.488 / F1 0.618** (21 TP, 4 FP, 22 FN) on heldout7. That does not beat the current rules (F1 down 0.007, precision down 0.112), so it is **not shipped**; it is parked on branch `rules-candidate-20261130-1000`. heldout7 is development data from now on.

**Cycle heldout8 (legal-tech document management and e-discovery, 95 tickets, 14 pages) — measurement only.** Scored once on the v2.7 rules (RULES_VERSION 7): **P 0.750 / R 0.140 / F1 0.235** (6 TP, 2 FP, 37 FN; 8 of 14 pages parsed into a decision). The set was written by a subagent that never saw the code; checksums were recorded before it was read and verified before the second measurement. A refined candidate rule set (the v8 candidate from the previous cycle plus: money amounts and comma-grouped numbers are not counts, "clean old X wording" counts as clean-up, exception lists exported one character per list item are glued back together, and "Our approach" / "principles" sections count as decision sections) was tuned on development data only. It reached precision 1.000 on every development set (heldout7 fixed from P 0.840 to 1.000) but scored **P 0.750 / R 0.140 / F1 0.235** (6 TP, 2 FP, 37 FN; 10 of 14 pages parsed) on heldout8, the same F1 as the current rules, so it is **not shipped**; it is parked on branch `rules-candidate-20261201-0354`. Disclosure: the candidate's heldout8 summary line was printed once by mistake in the middle of the cycle, before the final fixes; it was identical to the before-number and was not used for tuning. The dominant failure on this set is that most conflicts are obligation-style rules the rule engine does not yet understand, not a precision problem. heldout8 is development data from now on.

**Cycle heldout9 (precision agriculture / agtech farm management, 89 tickets, 14 pages) — measurement only.** Scored once on the v2.7 rules (RULES_VERSION 7): **P 0.611 / R 0.275 / F1 0.379** (11 TP, 7 FP, 29 FN; 10 of 14 pages parsed into a decision). The set was written by a subagent that never saw the code; checksums were recorded before it was read and verified before the second measurement. A candidate rule set (branch `rules-candidate-20261203-1856`: a fallback parser for prose policy pages with no "Decision" heading, and a daily clock-time window clause) was developed only on earlier sets (heldout3 F1 0.606→0.627, heldout5 0.639→0.759 with precision 0.793→0.833, heldout8 0.235→0.269; all other development sets unchanged) and then scored once on heldout9: **identical, P 0.611 / R 0.275 / F1 0.379** (12 of 14 pages parsed). It did not beat the current rules on the held-out set, so it is not shipped. Precision on heldout5–heldout8 development sets is still below 1.000 (pre-existing false positives). From now on heldout9 is development data.

**Cycle heldout10 (airline / aircraft maintenance software, 94 tickets, 14 pages) — measurement only.** Scored once on the v2.7 rules (RULES_VERSION 7): **P 0.583 / R 0.175 / F1 0.269** (7 TP, 5 FP, 33 FN; 8 of 14 pages parsed into a decision). The set was written by a subagent that never saw the code. Disclosure: the subagent's brief asked for `pageId:1` labels but the runner expects bare page ids, so the first run scored 0 TP; the labels were then stripped mechanically to bare ids (no case text was read or edited), and the checksums were re-recorded after that fix and verified before the second measurement. A candidate rule set (branch `rules-candidate-20261204-0347`) was developed only on earlier sets: tech-scoped exceptions ("the public docs site may use Algolia"), Korean negation and "X 대신", "clean old X wording" and mere mentions, duration-gated obligations ("more than 4 continuous hours" does not apply to a 3-hour preset), prohibitions qualified by "in any third-party X", plus the previous cycle's fallback policy parser and daily clock-window clause. On development data it moved heldout3 F1 0.606→0.627, heldout5 0.639→0.789 (precision 0.793→0.909), heldout7 0.625→0.635 (precision 0.952→1.000), heldout8 0.235→0.269, heldout9 0.379→0.393; all other sets unchanged. Scored once on heldout10 it gave **P 0.583 / R 0.175 / F1 0.269 (7 TP, 5 FP, 33 FN; 10 of 14 pages parsed)** — identical to the current rules, so it is not shipped. Recall remains the main gap: most conflicts are obligation-style rules. Precision on heldout5–heldout9 development sets is still below 1.000 (pre-existing false positives). From now on heldout10 is development data.
