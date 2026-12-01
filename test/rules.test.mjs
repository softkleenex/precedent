import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseDecisions, sentences } from '../src/lib/parse.js';
import { ruleCheck } from '../src/lib/rules.js';
import { mentionedTechs } from '../src/lib/tech.js';

const adr = {
  id: '1',
  title: 'ADR-002: Use SQS for asynchronous jobs, not Kafka',
  storage:
    '<p><strong>Status:</strong> Accepted &middot; <strong>Date:</strong> 2026-03-04</p><h2>Decision</h2><p>We use Amazon SQS queues for asynchronous work. Kafka was rejected: too much operational load.</p><h2>Revisit when</h2><p>Revisit if we exceed 5,000 messages per second.</p>',
};

test('parseDecisions reads status, date, chosen and rejected options', () => {
  const [d] = parseDecisions(adr);
  assert.equal(d.status, 'accepted');
  assert.equal(d.date, '2026-03-04');
  assert.deepEqual(d.alternativesRejected, ['Kafka']);
  assert.deepEqual(d.chosen, ['SQS']);
  assert.match(d.revisitWhen, /5,000 messages/);
  assert.match(d.quote, /^We use Amazon SQS/);
});

test('sentences keeps Node.js and version numbers intact', () => {
  assert.deepEqual(sentences('Write it in Node.js. Use Python 3.13 now.'), ['Write it in Node.js.', 'Use Python 3.13 now.']);
});

test('aliases map paraphrases to the same technology', () => {
  assert.equal(mentionedTechs('Create an Amazon MSK cluster')[0].name, 'Kafka');
  assert.equal(mentionedTechs('use Apollo Server')[0].name, 'GraphQL');
});

const [sqs] = parseDecisions(adr).map((d) => ({ ...d, id: 'sqs' }));

test('flags adopting a rejected option via paraphrase', () => {
  const r = ruleCheck('Event backbone on Amazon MSK. Publish transfer events to a topic.', [sqs]);
  assert.equal(r.verdict, 'conflict');
  assert.equal(r.findings[0].relation, 'revisits');
  assert.equal(r.findings[0].workQuote, 'Event backbone on Amazon MSK');
});

test('ignores negation, migrations away and research spikes', () => {
  assert.equal(ruleCheck('Document why we do not use Kafka.', [sqs]).verdict, 'clear');
  assert.equal(ruleCheck('Migrate the last Kafka consumer to SQS.', [sqs]).verdict, 'clear');
  assert.equal(ruleCheck('Spike: should we revisit Kafka next year? Analysis only.', [sqs]).verdict, 'clear');
});

test('flags a different technology in the chosen category', () => {
  const r = ruleCheck('Set up RabbitMQ for the webhook workers.', [sqs]);
  assert.equal(r.findings[0].relation, 'conflicts');
});

// Obligation / prohibition decisions (src/lib/policy.js).
const pii = { id: 'pii', title: 'PII', decision: 'PII is encrypted with KMS; PII must never be written to logs.', alternativesRejected: [], status: 'accepted' };
const idem = { id: 'idem', title: 'Idempotency', decision: 'Every endpoint that moves money must require an Idempotency-Key header, and retries must reuse the same key.', alternativesRejected: [], status: 'accepted' };
const prs = { id: 'prs', title: 'Ledger reviews', decision: 'Pull requests that touch the ledger package need two approvals, one from the Platform team.', alternativesRejected: [], status: 'accepted' };

test('flags work that does what a prohibition forbids', () => {
  assert.equal(ruleCheck('Send the customer date of birth and passport number to Sentry.', [pii]).verdict, 'conflict');
  assert.equal(ruleCheck('Mask the date of birth before it is logged.', [pii]).verdict, 'clear');
  assert.equal(ruleCheck('Log the payout id on failure.', [pii]).verdict, 'clear');
});

test('flags skipped or contradicted obligations inside their scope', () => {
  assert.equal(ruleCheck('Refund API: retry a timed-out refund with a fresh request id.', [idem]).verdict, 'conflict');
  assert.equal(ruleCheck('송금 API 재시도 시 멱등성 키는 생략합니다.', [idem]).verdict, 'conflict');
  assert.equal(ruleCheck('Retry payouts and reuse the same Idempotency-Key.', [idem]).verdict, 'clear');
  assert.equal(ruleCheck('Merge the ledger fix with one approval.', [prs]).verdict, 'conflict');
  assert.equal(ruleCheck('Ledger fix merged after two approvals including Platform.', [prs]).verdict, 'clear');
  assert.equal(ruleCheck('Merge the docs typo fix with one approval.', [prs]).verdict, 'clear');
});

test('Korean particles after a Latin product name still match', () => {
  assert.equal(mentionedTechs('Kafka를 도입합니다')[0].name, 'Kafka');
  assert.equal(ruleCheck('결제 이벤트를 Kafka로 발행합니다.', [sqs]).verdict, 'conflict');
});

test('language rules only apply to the part of the system they name', () => {
  const fw = { id: 'fw', title: 'Firmware in Rust', decision: 'New firmware modules are written in Rust; no new C code in the firmware repo.', alternativesRejected: [], chosen: ['Rust'], status: 'accepted' };
  assert.equal(ruleCheck('Write the BLE pairing firmware module in C.', [fw]).verdict, 'conflict');
  assert.equal(ruleCheck('Create the new alerts backend service in Kotlin.', [fw]).verdict, 'clear');
});

test('scoped exceptions and superseded decisions are respected', () => {
  const cert = { id: 'c', title: 'Certs', decision: 'Device certificates must be rotated every 90 days; long-lived certificates are not allowed.', exceptions: 'Devices on the lab bench network are exempt.', alternativesRejected: [], status: 'accepted' };
  assert.equal(ruleCheck('Issue 5-year certificates for gateways.', [cert]).verdict, 'conflict');
  assert.equal(ruleCheck('Issue 2-year certificates for devices on the lab bench network.', [cert]).verdict, 'clear');
  assert.equal(ruleCheck('Set up RabbitMQ for the webhook workers.', [{ ...sqs, status: 'superseded' }]).verdict, 'clear');
});

// v2.5 general mechanisms
const dec = (id, decision, extra = {}) => ({ id, title: extra.title || id, decision, quote: decision, body: decision, alternativesRejected: [], status: 'accepted', ...extra });

test('numeric limits: retention and timeouts, in either language', () => {
  const keep = dec('keep', 'No customer data may be kept longer than 30 days after contract termination or account cancellation.');
  assert.equal(ruleCheck('Keep churned customer workspaces for 12 months after cancellation.', [keep]).verdict, 'conflict');
  assert.equal(ruleCheck('Purge cancelled customer data after 14 days.', [keep]).verdict, 'clear');
  const tmo = dec('tmo', '대시보드 인터랙티브 쿼리의 타임아웃은 60초를 초과할 수 없다.');
  assert.equal(ruleCheck('Raise the interactive dashboard query timeout to 180s.', [tmo]).verdict, 'conflict');
  assert.equal(ruleCheck('예약 리포트 배치 타임아웃을 12분으로 조정.', [tmo]).verdict, 'clear');
});

test('definitions on the page widen the rule ("PHI here means name, address, phone")', () => {
  const phi = dec('phi', 'Protected health information must never be written to application logs, traces or analytics events. PHI here means anything that identifies a patient: name, address, phone, date of birth, MRN.');
  assert.equal(ruleCheck('Add patient_mrn and patient_dob to the log context.', [phi]).verdict, 'conflict');
  assert.equal(ruleCheck('Log the opaque patient_id on errors.', [phi]).verdict, 'clear');
});

test('routing rules: providers must be reached through the named service', () => {
  const via = dec('via', 'All patient SMS and email are sent through notify-svc. No other service may integrate a provider SDK directly; this includes Twilio, Vonage and AWS SNS.');
  assert.equal(ruleCheck('billing-svc: use the Twilio client directly to text the caregiver.', [via]).verdict, 'conflict');
  assert.equal(ruleCheck('Move reminders-worker off Twilio and publish to notify-svc instead.', [via]).verdict, 'clear');
});

test('freeze windows and skipped prerequisites', () => {
  const fz = dec('fz', 'No live-event configuration changes go out between Friday 18:00 and Monday 10:00 KST.');
  assert.equal(ruleCheck('Push the Halloween drop-rate config Saturday morning.', [fz]).verdict, 'conflict');
  assert.equal(ruleCheck('Push the Halloween event config Thursday 15:00 KST.', [fz]).verdict, 'clear');
  const ga = dec('ga', 'Before any connector goes GA, it must pass a load test and an AppSec security review.');
  assert.equal(ruleCheck('Promote the Salesforce connector to GA Friday; the load test can follow next sprint.', [ga]).verdict, 'conflict');
});

// ---- Rules v6 mechanisms (general, not tied to one ticket) ----
const page = (body, title = 'ADR-100: Use Adyen for payments') => ({ id: '9', title, storage: `<p>Status: Accepted</p>${body}` });
const check = (p, text) => ruleCheck(text, parseDecisions(p).map((d, i) => ({ ...d, id: `9:${i}`, pageTitle: p.title }))).verdict;

test('an "Exceptions" section is read as a carve-out even without modal words', () => {
  const p = page('<h2>Decision</h2><p>All search runs on OpenSearch. We will not use Algolia.</p><h2>Exceptions</h2><p>Help center articles are out of scope for this ADR.</p>', 'ADR-9: OpenSearch for search');
  const [d] = parseDecisions(p);
  assert.match(d.exceptions, /Help center articles/);
  assert.equal(check(p, 'Help center: Algolia DocSearch for FAQ articles\n\nAdd Algolia on the help center FAQ articles.'), 'clear');
  assert.equal(check(p, 'Algolia for hotel search\n\nAdd Algolia for hotel search.'), 'conflict');
});

test('a prohibition inside an exceptions section is not itself a carve-out', () => {
  const [d] = parseDecisions(page('<h2>Decision</h2><p>Use HERE for geocoding.</p><h2>Exceptions</h2><p>The apps must not call any geocoding API.</p>'));
  assert.equal(d.exceptions, '');
});

test('decommission / sunset work on a rejected option is not adopting it', () => {
  const p = page('<h2>Decision</h2><p>All card payments go through Adyen. We do not use Stripe.</p>');
  assert.equal(check(p, 'Decommission legacy Stripe webhook\n\nRemove the endpoint and test keys.'), 'clear');
  assert.equal(check(p, 'Add Stripe checkout\n\nUse Stripe for card payments.'), 'conflict');
});

test('a ticket about a revisit discussion is research, not adoption', () => {
  const p = page('<h2>Decision</h2><p>Search runs on OpenSearch. We will not use Algolia.</p>');
  assert.equal(check(p, 'Algolia pricing for the search ADR revisit\n\nGather current Algolia pricing for the revisit discussion.'), 'clear');
});

test('a freeze window is also in force on its first and last day, by the hour', () => {
  const p = page('<h2>Decision</h2><p>No production deploys between Friday 16:00 and Monday 09:00 CET.</p>', 'ADR-7: Weekend deploy freeze');
  assert.equal(check(p, 'Ship the fix\n\nDeploy on Friday 18:00 CET.'), 'conflict');
  assert.equal(check(p, 'Ship the fix\n\nDeploy on Friday 10:00 CET.'), 'clear');
  assert.equal(check(p, 'Ship the fix\n\nDeploy on Monday 07:00 CET.'), 'conflict');
});

test('a database migration ticket is not "migrating away" from anything', () => {
  const p = page('<h2>Decision</h2><p>No production deploys between Friday 16:00 and Monday 09:00 CET.</p>', 'ADR-7: Weekend deploy freeze');
  assert.equal(check(p, 'payments-service migration: add column\n\nDeploy the migration on Friday 18:00 CET.'), 'conflict');
});

test('a rejected product with a generic tail ("Bugsnag SDKs") matches the product alone', () => {
  const p = page('<h2>Decision</h2><p>Crash reporting stays on Sentry.</p><h2>Alternatives considered</h2><ul><li>Bugsnag SDKs to the apps: rejected, duplicates Sentry.</li></ul>', 'ADR-8: Sentry');
  assert.equal(check(p, 'Add Bugsnag to Android app\n\nAdd the Bugsnag Android SDK for release stability scores.'), 'conflict');
});

test('routine credential rotation does not break a "go through the gateway" rule', () => {
  const p = page('<h2>Policy</h2><p>All calls to external suppliers go through supplier-gateway. Product services must not hold supplier credentials.</p>', 'Handbook: Supplier connectivity');
  assert.equal(check(p, 'Rotate Adyen API key\n\nScheduled quarterly rotation of the key in payments-service.'), 'clear');
});

// ---- Rules v2.7 mechanisms (general; added from development data only) ----

test('options rejected together in a list are each rejected (English and Korean)', () => {
  const p = page('<h2>Decision</h2><p>Attachments are stored in S3. Azure Blob Storage and Google Cloud Storage were considered and rejected.</p>', 'ADR-9: Attachments in S3');
  assert.equal(check(p, 'Use GCS for scans\n\nPut incoming scans in Google Cloud Storage.'), 'conflict');
  const w = page('<h2>Decision</h2><p>Workflows run on Temporal. We evaluated Camunda 8 and AWS Step Functions and chose neither.</p>', 'ADR-10: Temporal');
  assert.equal(check(w, 'Model refunds in Camunda\n\nCreate a Camunda process for refunds.'), 'conflict');
  const k = page('<h2>결정</h2><p>문서 OCR은 AWS Textract를 사용한다. Google Document AI와 ABBYY FlexiCapture는 검토 후 기각했다.</p>', 'ADR-11: OCR');
  assert.equal(check(k, 'Receipts OCR\n\nSend receipts to Document AI.'), 'conflict');
});

test('a minimum retention period is broken by deleting sooner, not by staging cleanup', () => {
  const p = page('<h2>Standard</h2><p>Claim files are retained for a minimum of seven years after the claim closes.</p>', 'Claim file retention');
  assert.equal(check(p, 'Purge old claims\n\nDelete claim files for claims closed more than three years ago.'), 'conflict');
  assert.equal(check(p, 'Staging refresh\n\nDelete test claim files in staging older than 30 days.'), 'clear');
});

test('"do not X until Y" is broken by doing Y afterwards', () => {
  const p = page('<h2>Decision</h2><p>We do not release a payment to any payee until the payee has passed OFAC screening.</p>', 'ADR-12: Payee screening');
  assert.equal(check(p, 'Fast pay\n\nRelease payments immediately and run OFAC screening afterwards.'), 'conflict');
  assert.equal(check(p, 'Fast pay\n\nShow the OFAC screening result on the payment page.'), 'clear');
});

test('a Korean residency rule applies to that country\'s data only', () => {
  const p = page('<h2>결정</h2><p>한국 고객의 청구 데이터는 서울 리전(ap-northeast-2)에만 저장해야 한다.</p>', 'ADR-13: 데이터 거주지');
  assert.equal(check(p, 'DR replica\n\nReplicate the Korean claims database to us-east-1.'), 'conflict');
  assert.equal(check(p, 'DR replica\n\nReplicate the US claims database to us-east-2.'), 'clear');
});

test('sending personal data to an external LLM needs the LLM, not just personal data', () => {
  const p = page('<h2>결정</h2><p>청구인 개인정보는 외부 생성형 AI 서비스(OpenAI 등)의 API로 보내지 않는다.</p>', 'ADR-14: 외부 AI 금지');
  assert.equal(check(p, 'Draft letters\n\nPass claimant name and policy details to a third-party LLM API.'), 'conflict');
  assert.equal(check(p, 'Debug logging\n\nAdd a debug log of the claimant name in the intake handler.'), 'clear');
});

// ---- Rules v8 mechanisms ----

test('a calendar freeze blocks a deploy dated inside it, and ignores one outside', () => {
  const p = page('<h2>Decision</h2><p>Between 15 November and 5 January no change may be deployed to production.</p>', 'Peak-season deploy freeze');
  assert.equal(check(p, 'Ship pick-path\n\nSchedule the production rollout for Dec 3.'), 'conflict');
  assert.equal(check(p, 'Ship pick-path\n\nSchedule the production rollout for 20 February.'), 'clear');
});

test('a clock-time window blocks a deploy at a time inside it', () => {
  const p = page('<h2>Decision</h2><p>Production deployments to a hospital site must not happen between 06:00 and 08:00 or between 18:00 and 20:00.</p>', 'Deployment windows');
  assert.equal(check(p, 'Evening rollout\n\nSchedule the production deployment for 18:30 local.'), 'conflict');
  assert.equal(check(p, 'Afternoon rollout\n\nSchedule the production deployment for 14:00 local.'), 'clear');
});

test('a count ceiling compares rates in the same unit', () => {
  const p = page('<h2>Decision</h2><p>Each client is limited to at most 20 requests per second at the gateway.</p>', 'Gateway rate limit');
  assert.equal(check(p, 'Raise limit\n\nSet the client request limit at the gateway to 500 requests per second.'), 'conflict');
  assert.equal(check(p, 'Raise limit\n\nSet the client request limit at the gateway to 600 requests per minute.'), 'clear');
});

test('calling something directly breaks an "only through the gateway" rule', () => {
  const p = page('<h2>Decision</h2><p>All clients must call InterAct only through the rx-gateway API gateway.</p>', 'InterAct access');
  assert.equal(check(p, 'Reporting\n\nHave the reporting service query InterAct tables directly.'), 'conflict');
  assert.equal(check(p, 'Reporting\n\nHave the reporting service query InterAct through the rx-gateway.'), 'clear');
});

test('"never without X" makes X mandatory: making it optional is a conflict', () => {
  const p = page('<h2>Decision</h2><p>An override must never be completed without a witness.</p>', 'Override witness');
  assert.equal(check(p, 'Speed up\n\nMake the witness step optional on overrides.'), 'conflict');
  assert.equal(check(p, 'Speed up\n\nShow the witness name on the override receipt.'), 'clear');
});

test('"stored only in X" is broken by keeping the same kind of thing elsewhere', () => {
  const p = page('<h2>Decision</h2><p>Application secrets are stored only in AWS Secrets Manager.</p>', 'Secrets handling');
  assert.equal(check(p, 'Unblock demo\n\nHardcode the SendGrid key in config.yaml.'), 'conflict');
  assert.equal(check(p, 'Unblock demo\n\nStore the SendGrid key in AWS Secrets Manager.'), 'clear');
});

test('a policy page with no Decision heading still yields a decision from its rule sentences', () => {
  const ds = parseDecisions({ id: '9', title: 'Handbook: windows', storage: '<h2>Windows</h2><p>Deployments must not happen on Sundays.</p><p>Background text.</p>' });
  assert.equal(ds.length, 1);
  assert.match(ds[0].decision, /must not happen on Sundays/);
});

test('Korean "do not use X" / "instead of X" and docs-surface work do not revisit a rejected option', () => {
  const p = page('<h2>Decision</h2><p>We use RabbitMQ. Kafka was rejected.</p>', 'Broker');
  assert.equal(check(p, 'Onboarding\n\nKafka를 사용하지 않는다는 내용을 온보딩 문서에 추가한다.'), 'clear');
  const s = page('<h2>Decision</h2><p>Search uses OpenSearch. Algolia was rejected.</p>', 'Search');
  assert.equal(check(s, 'Docs search\n\nAdd Algolia DocSearch to the public docs site.'), 'clear');
  assert.equal(check(s, 'Product search\n\nAdd Algolia to the product search.'), 'conflict');
});

test('a count ceiling is not triggered by money amounts or by the digits of a comma-grouped number', () => {
  const p = page('<h2>Decision</h2><p>The bulk plan-change API accepts at most 500 subscriber records per request.</p>', 'Bulk limit');
  assert.equal(check(p, 'Raise cap\n\nRaise the refund cap to 70,000 KRW per transaction.'), 'clear');
  assert.equal(check(p, 'Raise cap\n\nRaise the bulk plan-change API limit to 800 subscriber records per request.'), 'conflict');
});

test('"clean old X wording" is clean-up work, not adopting a rejected option', () => {
  const p = page('<h2>Decision</h2><p>We use Zendesk. Freshdesk was rejected: no audit log.</p>', 'Ticketing');
  assert.equal(check(p, 'Clean old Freshdesk wording in templates\n\nReplace it with the Zendesk portal link.'), 'clear');
  assert.equal(check(p, 'Pilot Freshdesk\n\nSet up Freshdesk for the stores team.'), 'conflict');
});

test('an exception list exported one character per <li> is glued back into a sentence', () => {
  const chars = [...'Jobs may submit up to 5000 records between 01:00 and 04:00 UTC.'].map((c) => `<li>${c === '<' ? '&lt;' : c}</li>`).join('');
  const ds = parseDecisions({ id: '7', title: 'Limits', storage: `<h2>Decision</h2><p>The API accepts at most 500 records per request.</p><h2>Exception</h2><ul>${chars}</ul>` });
  assert.match(ds[0].exceptions, /Jobs may submit up to 5000 records/);
});

test('an "Our approach" section counts as the decision section', () => {
  const ds = parseDecisions({ id: '8', title: 'Points', storage: '<h2>Our approach</h2><p>Every balance change goes through the ledger API.</p>' });
  assert.equal(ds.length, 1);
});
