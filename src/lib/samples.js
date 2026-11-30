// Sample decision pages (the demo team's ADRs and meeting notes), so a site without Confluence
// can try Precedent from the Jira issue panel. Loaded only when a user clicks "Load sample decisions".

export const SAMPLE_PAGES = [
 {
  "id": "sample-65699",
  "title": "ADR-001: PostgreSQL as the system of record",
  "storage": "<p><strong>Status:</strong> Accepted &middot; <strong>Date:</strong> 2026-02-11 &middot; <strong>Owners:</strong> Platform team</p><h2>Context</h2><p>The ledger stores money movements. Every transfer writes at least two entries that must commit together, and finance needs ad-hoc reporting with joins across accounts, entries and settlements.</p><h2>Decision</h2><p>We use PostgreSQL as the single system of record for all ledger and account data. We will not introduce MongoDB or any other document database for ledger, transaction or account data.</p><h2>Alternatives considered</h2><ul><li>MongoDB: rejected. Multi-document transactions exist but are slower and our team has no operational experience with them; schema flexibility is not worth losing strict constraints on money data.</li><li>DynamoDB: rejected because reporting queries would need a separate analytics copy.</li></ul><h2>Consequences</h2><p>Schema changes go through Alembic migrations. Flexible metadata may be stored in a JSONB column instead of a new database.</p>",
  "version": 1
 },
 {
  "id": "sample-458753",
  "title": "ADR-002: Use SQS for asynchronous jobs, not Kafka",
  "storage": "<p><strong>Status:</strong> Accepted &middot; <strong>Date:</strong> 2026-03-04</p><h2>Context</h2><p>We need background processing for webhooks, settlement files and email. We are six engineers with no dedicated ops person.</p><h2>Decision</h2><p>We use Amazon SQS queues for asynchronous work. Kafka was rejected: running and upgrading a Kafka cluster is more operational load than a six-person team can carry, and we do not need event replay today.</p><h2>Revisit when</h2><p>Revisit if we need ordered event replay across services or exceed 5,000 messages per second.</p>",
  "version": 1
 },
 {
  "id": "sample-164005",
  "title": "ADR-003: Public partner API is REST with OpenAPI",
  "storage": "<p><strong>Status:</strong> Accepted &middot; <strong>Date:</strong> 2026-04-22</p><h2>Decision</h2><p>The public partner API is REST described by an OpenAPI 3.1 spec, versioned in the URL (/v1/). We decided not to offer GraphQL to partners, because per-field authorization and query cost limits are hard to audit for a regulated payments API.</p><p>Internal tools may use whatever fits, but anything partners call must be in the OpenAPI spec.</p>",
  "version": 1
 },
 {
  "id": "sample-458770",
  "title": "ADR-004: Authentication through Auth0 (OIDC)",
  "storage": "<p><strong>Status:</strong> Accepted &middot; <strong>Date:</strong> 2026-05-09</p><h2>Decision</h2><p>All user sign-in goes through Auth0 using OIDC. We will not store passwords or build our own login, password reset or MFA flows.</p><p>Rationale: SOC 2 scope is smaller when credentials never touch our database, and Auth0 already provides MFA.</p>",
  "version": 1
 },
 {
  "id": "sample-360450",
  "title": "ADR-005: Frontend server state with TanStack Query",
  "storage": "<p><strong>Status:</strong> Accepted &middot; <strong>Date:</strong> 2026-06-17 &middot; Supersedes the 2025 Redux decision</p><h2>Decision</h2><p>New frontend code uses TanStack Query for server state. Redux is superseded and must not be added to new screens; existing Redux slices are migrated when touched.</p>",
  "version": 1
 },
 {
  "id": "sample-491523",
  "title": "2026-10-14 Platform sync — meeting notes",
  "storage": "<p><strong>Attendees:</strong> Platform team, Payments team</p><h2>Discussion</h2><ul><li>Settlement job failures last week were caused by retries without idempotency keys.</li><li>Debate about splitting the ledger service.</li></ul><h2>Decisions</h2><ul><li>Decision: every endpoint that moves money must require an Idempotency-Key header, and retries must reuse the same key.</li><li>Decision: no new microservices until the ledger monolith has full test coverage on transfers; new features go into the existing ledger service.</li></ul><h2>Action items</h2><ul><li>Add idempotency middleware (Payments team).</li></ul>",
  "version": 1
 }
];
