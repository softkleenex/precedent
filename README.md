<p><img src="docs/brand/icon.svg" width="64" height="64" alt="Precedent icon"></p>

# Precedent

**Your team already decided. Precedent makes sure people — and coding agents — remember.**

[![Precedent: a quoted ADR-002 decision flagged on a Jira issue](docs/brand/cover.png)](https://youtu.be/yqWoGHjUo5o)

▶ **[Watch the 2:54 demo on YouTube](https://youtu.be/yqWoGHjUo5o)** · [Devpost](https://devpost.com/software/precedent-k4ruoc)

Teams record decisions in Confluence: ADRs, design docs, meeting notes. Then a new Jira issue proposes MongoDB for the ledger the team ruled out in February, or a coding agent happily wires up Kafka the team rejected in March. Nobody notices until review — or production.

Precedent is a Forge app that turns those pages into a quote-backed decision registry and checks new work against it, wherever the work starts:

| Where work starts | What Precedent does |
|---|---|
| A Jira issue is created | Checks it, and comments if it conflicts with a decision, quoting both sides |
| You open a Jira issue | Issue panel shows conflicts, rejected options being revisited, and decisions it follows |
| Claude Code / Cursor / any MCP client | `check-plan` tool returns **STOP** with the conflicting decision before code is written |
| Rovo chat | *Decision Keeper* agent answers "why do we use X?" with the source page |

Built entirely on Forge — UI Kit, KVS, product events, `rovo:agent`, `rovo:skill`, `rovo:mcp`. No external servers, no API keys, **no AI bill**: extraction and checks are deterministic, and judgement is delegated to the agent already in the loop (Claude Code, Cursor, Rovo). **Runs on Atlassian** eligible.

## Why trust it: everything is quoted, nothing is invented

1. **Extraction is structural, not generative.** Precedent reads what ADRs and meeting notes already contain — `Status`, `Date`, the *Decision* section, *Alternatives considered*, *Revisit when*, `Decision:` bullets — and copies it. A decision can't appear in the registry unless it's written on the page.
2. **Checks quote both sides.** A finding shows the exact sentence of the issue or plan and the exact decision text, with a link to the page.
3. **Paraphrases are caught, noise is not.** A technology knowledge base maps paraphrases (Amazon MSK → Kafka, Apollo → GraphQL, Couchbase → document DB) and flags a different choice in a decided category (RabbitMQ when the team chose SQS). Negations ("we do not use Kafka"), migrations away, research spikes and scoped exceptions ("internal tools may use whatever fits") are ignored.
4. **Agents do the judgement.** `check-plan` returns STOP for clear conflicts and REVIEW with the related decisions otherwise, so Claude Code / Cursor / Rovo can reason about obligation-style rules ("every money-moving endpoint must require an Idempotency-Key").

## Measured

`eval/` holds **frozen held-out sets** written by an agent that never saw the rule code (a new company and domain each time), scored once: on the newest (municipal water utility, 90 tickets) the current rules (v2.13) reach **precision 0.84 / recall 0.47**; on commercial real estate property management (90 tickets) v2.13 reached 0.87 / 0.64 (v2.12: 0.87 / 0.62); on aircraft maintenance/MRO software (96 tickets) v2.12 reached 0.92 / 0.55; on beverage-alcohol distribution (89 tickets) and EV public-charging (91 tickets) v2.12 reached 0.92 / 0.31 and 0.89 / 0.54; on satellite ground-station operations (92 tickets) v2.12 reached 0.72 / 0.54 (v2.11: 0.74 / 0.51); on the three before (disaster-relief non-profit, 90 tickets; music streaming & ticketing, 90 tickets; veterinary clinic chain, 90 tickets) v2.11 reached **0.92 / 0.56**, **0.65 / 0.40** and **0.81 / 0.53** (v2.10 on the latter: 0.79 / 0.48); on construction project management (87 tickets) v2.10 reached 1.00 / 0.18 (v2.9: 1.00 / 0.11); on the three before (legal tech / document management, 89 tickets; municipal permitting, 95 tickets; food-delivery marketplace, 92 tickets) v2.9 reached **precision 0.86 / recall 0.57**, **0.86 / 0.55** and **0.63 / 0.49**; on renewable energy operations (95 tickets) v2.9 reached 0.88 / 0.35 (v2.8: 0.87 / 0.33); on the one before (commercial real estate, 90 tickets) v2.8 reached 0.92 / 0.27 (v2.7: 0.86 / 0.27); on the six before those (hospital pharmacy, cold-chain logistics, telecom billing, legal e-discovery, precision agriculture and aircraft maintenance; 551 tickets) v2.7 reached pooled **precision 0.78 / recall 0.33** (per set: precision 0.58–0.95, recall 0.14–0.54). Recall depends heavily on how a domain phrases its obligations — `node eval/run_heldout.mjs eval/heldout25` (and `heldout5`–`heldout24`). Earlier sets: insurance claims 0.91 / 0.23 (v2.6), travel booking 0.72 / 0.39 (v2.5). Pooled over the fifteen newest sets (1366 tickets), each scored once with the rules shipped at the time (v2.8–v2.13): **precision 0.83 / recall 0.46**. Once measured, a set becomes development data; on the original 69-ticket development set precision is 1.000. Conflicts the rules can't judge come back as *related decisions* for the calling agent. Details in [`eval/RESULTS.md`](eval/RESULTS.md).

## Architecture

```
Confluence page created/updated ──► on-page-changed ──► parse.js (structure) ──► KVS registry
Jira issue created ───────────────► on-issue-created ─► rules.js + tech.js ──► comment + cache
Jira issue panel (UI Kit) ────────► resolver ─────────► check (cached by content hash)
Rovo agent / rovo:skill / rovo:mcp ─► actions: search-decisions · get-decision · check-plan · check-issue
```

- `src/lib/parse.js` — structural decision extraction from Confluence storage format
- `src/lib/rules.js` — conflict rules (rejections, category conflicts, prohibitions, exceptions, negation)
- `src/lib/tech.js` — technology categories and aliases
- `src/lib/text.js` — normalisation and keyword retrieval
- `src/actions.js` — the four tools shared by the agent, the skill and the MCP server
- `src/events.js` — page and issue triggers
- `src/frontend/` — issue panel and Confluence registry page (UI Kit)

### Cost and safety controls
- No LLM calls in the app: nothing to bill, nothing leaves the site, results are reproducible.
- Issue checks are cached per issue by content hash; unchanged pages are never re-parsed.
- Reads in the issue panel and actions run `asUser()`, so nobody sees decisions or issues they can't already see.

## Install (judges / testers)

1. Open the installation link from the Devpost submission, pick your site and click **Install**. If your site has Confluence, tick **Confluence** in the install dialog (it is not ticked by default). Installation can take a few minutes on a new site.
2. **Fastest path (works without Confluence):** open any Jira issue, click the **Apps** icon in the issue header → **Precedent**, then **Load sample decisions**. Six sample decisions (PostgreSQL, SQS not Kafka, REST, Auth0, TanStack Query, idempotency keys) are loaded; **Remove samples** takes them out again.
3. **With your own decisions:** in Confluence, label a few pages `decision` or `adr` (or title them `ADR-…`). Precedent syncs them on save; or open **Apps → Precedent — Decisions → Sources → Sync**.
4. Create a Jira issue that contradicts one of them, e.g. *"Store transaction history in MongoDB"*. Within seconds Precedent comments with both quotes; the **Precedent** panel shows the collision card.

### Connect Claude Code (or any MCP client)
1. Site admin: **Administration → Apps → Sites → Connected apps → Precedent → Expose tools to MCP-compatible apps → Enable tools**.
2. Add to your repo's `.mcp.json`:
   ```json
   { "mcpServers": { "precedent": { "type": "http", "url": "https://mcp.atlassian.com/forge/d461354f-ea80-4fd5-b6ac-207c677f72cd" } } }
   ```
3. Run `/mcp` in Claude Code, authenticate, and add the instructions from [`agent-skill/SKILL.md`](agent-skill/SKILL.md) to your `CLAUDE.md`.

## Develop

```bash
npm install
forge deploy -e development
forge install -p Jira -s <site> -e development && forge install -p Confluence -s <site> -e development
npm test && node eval/run_rules.mjs
```

## License
MIT
