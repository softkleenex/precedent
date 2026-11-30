# Marketplace listing draft (free app)

Assets in this folder: `logo144.png` (144x144), `banner.png` (1120x548), `highlight1_jira_panel.png`, `highlight2_agent_stop.png`, `highlight3_rovo.png` (1840x900 each).

## App name (≤60)
Precedent for Jira

## Tagline (≤130)
Checks Jira issues and coding-agent plans against the decisions your team already recorded in Confluence, quoting both sides.

## Summary
Teams record decisions in Confluence (ADRs, design docs, meeting notes) and then forget them. Precedent turns those pages into a quote-backed decision registry and checks new work against it: when a Jira issue is created, in the issue panel, from Claude Code / Cursor through MCP, and in Rovo chat. Checks are deterministic and run entirely on Atlassian (no external services, no AI bill).

## Highlights (exactly 3)
1. **Catch revisited decisions on the issue** — `highlight1_jira_panel.png`
   The issue panel shows when work adopts an option a decision rejected, with the issue sentence and the decision text side by side and a link to the page.
2. **Stop coding agents before they write code** — `highlight2_agent_stop.png`
   The `check-plan` MCP tool returns STOP with the conflicting decision, so Claude Code, Cursor or any MCP client asks the user before going against the team.
3. **Ask Rovo why** — `highlight3_rovo.png`
   The Decision Keeper agent answers "why do we use X?" with the source page and date.

## Release summary (1.0)
Decision registry from labelled Confluence pages, Jira issue panel and auto-comment on new issues, `check-plan` MCP tool, Rovo agent. Deterministic rules; evaluated on frozen held-out sets (see eval/RESULTS.md).

## Links
- Documentation: https://github.com/softkleenex/precedent#readme
- Privacy policy: https://github.com/softkleenex/precedent/blob/master/PRIVACY.md
- Terms of use / EULA: https://github.com/softkleenex/precedent/blob/master/docs/marketplace/TERMS.md
- Support / issue tracker: https://github.com/softkleenex/precedent/issues

## Privacy & Security tab
- Runs on Atlassian: Forge hosted compute and Forge storage only; no remote backends, no Connect modules.
- External egress: none declared; no third-party calls.
- End-user data stored: excerpts of decision pages (title, URL, date, decision/rejected-option sentences) and cached check results, keyed by page/issue id. No account ids, emails or credentials.
- Data residency: all data is in Forge hosted storage, which follows the host site's data residency.
- Logging: no end-user content logged beyond Forge platform defaults.

## Scopes and why
| Scope | Why |
|---|---|
| `storage:app` | Keep the decision registry and cached results in Forge storage |
| `read:jira-work` | Read the summary/description of the issue being checked |
| `write:jira-work` | Post the conflict comment on a newly created issue |
| `search:confluence` | Find pages labelled `decision` / `adr` |
| `read:page:confluence` | Read those pages to extract the decision text |
| `read:label:confluence` | Detect the decision labels |
| `read:confluence-content.summary` | Page titles/links for quotes |

## Who must do what
- Owner (cannot be delegated): Marketplace partner registration, Partner Agreement, identity/business verification, security questionnaire, 2SV, security contact.
- Then: enable sharing in the developer console, create the listing with the text and assets above, link the Forge app, submit for review.
