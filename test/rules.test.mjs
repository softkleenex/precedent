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

test('a policy page with no "Decision" heading still yields a decision from its normative sentences', () => {
  const p = {
    id: '30',
    title: 'Export size limits',
    storage: '<p>Status: Approved</p><p>A single export request is capped at 50,000 documents. Larger exports must be split into batches.</p><h2>Why</h2><p>The queue must stay responsive.</p>',
  };
  const ds = parseDecisions(p);
  assert.equal(ds.length, 1);
  assert.match(ds[0].body, /capped at 50,000/);
  assert.doesNotMatch(ds[0].body, /responsive/); // the "Why" section is not part of the rule
});

test('a proposed page without a Decision heading does not become a decision', () => {
  const p = { id: '31', title: 'RFC: freeze Fridays', storage: '<p>Status: Proposed</p><h2>Proposal</h2><p>We propose that deployments must not happen on Fridays.</p>' };
  assert.equal(parseDecisions(p).length, 0);
});

test('a daily clock-time window blocks work scheduled inside it and allows work outside it', () => {
  const p = page(
    '<h2>Decision</h2><p>Production deployments to a hospital site must not happen between 06:00 and 08:00 or between 18:00 and 20:00 local time.</p>',
    'ADR-40: Deployment windows'
  );
  assert.equal(check(p, 'Nightly deploy\n\nSchedule the production deploy for 07:00 local time.'), 'conflict');
  assert.equal(check(p, 'Afternoon deploy\n\nSchedule the production deploy for 14:00 local time.'), 'clear');
});

// --- Cycle 20261204 mechanisms ---
const searchAdr = page(
  '<h2>Decision</h2><p>We use OpenSearch for drug catalog search.</p><h2>Alternatives</h2><ul><li>Algolia: rejected, hosted SaaS.</li></ul><h2>Exceptions</h2><p>The public marketing website and the public documentation site contain no PHI and may use Algolia DocSearch.</p>',
  'ADR-50: Search engine'
);
test('an exception naming a technology covers work in its own scope, but not elsewhere', () => {
  assert.equal(check(searchAdr, 'Add Algolia DocSearch to docs\n\nIntegrate Algolia DocSearch on the public documentation site.'), 'clear');
  assert.equal(check(searchAdr, 'Add Algolia to the clinical console\n\nUse Algolia for the medication lookup screen.'), 'conflict');
});

test('Korean negation and "instead of" are not adoption', () => {
  assert.equal(check(adr, 'Kafka를 사용하지 않는다는 문서 작성\n\n온보딩 문서에 Kafka를 사용하지 않는다고 적는다.'), 'clear');
  assert.equal(check(adr, 'Kafka 대신 SQS로 이전\n\nKafka 대신 SQS를 사용한다.'), 'clear');
});

test('wording that merely mentions an option, or cleans old wording, is not adoption', () => {
  assert.equal(check(adr, 'Clean old Kafka wording in templates\n\nA few templates still mention Kafka in the footer. Replace it with SQS.'), 'clear');
});

test('an approval rule gated by a duration threshold does not apply to work below it', () => {
  const p = page(
    '<h2>Decision</h2><p>Any run that keeps a single valve open for more than 4 continuous hours must be approved by a second authorised user before dispatch.</p>',
    'ADR-51: Long valve runs'
  );
  assert.equal(check(p, 'Add 3-hour preset\n\nAdd a 3-hour run preset; no extra approval needed.'), 'clear');
  assert.equal(check(p, 'Add 8-hour preset\n\nAdd an 8-hour run preset; no extra approval needed.'), 'conflict');
});

test('a prohibition qualified by "in any third-party X" rejects the pairing, not the bare noun', () => {
  const [d] = parseDecisions(page('<h2>Decision</h2><p>Imagery is stored in our own buckets. We will not host grower imagery in any third-party imagery platform.</p>', 'ADR-52: Imagery'));
  assert.ok(d.alternativesRejected.some((r) => /third-party/.test(r)));
  assert.ok(!d.alternativesRejected.includes('grower imagery'));
});

test('a decision that only rejects technologies does not make them "the chosen" ones for their category', () => {
  const p = page('<h2>Decision</h2><p>Flutter and React Native (including Expo) are rejected for the scanner app because of latency.</p>', 'ADR-53: Scanner client');
  assert.equal(check(p, 'Redesign the confirm screen in Jetpack Compose\n\nRedesign the medication confirmation screen in Jetpack Compose.'), 'clear');
  assert.equal(check(p, 'Rewrite scanner in Flutter\n\nRebuild the scan and confirm screens in Flutter for faster iteration.'), 'conflict');
});

test('a "<technology> for <subject>" category rule only applies to work about that subject', () => {
  const p = page('<h2>Decision</h2><p>All engine sensor telemetry is stored in TimescaleDB on our PostgreSQL cluster. InfluxDB was rejected.</p>', 'ADR-54: TimescaleDB for engine telemetry');
  assert.equal(check(p, 'Offline checklists with Firestore\n\nUse Firestore for the tablet walkaround checklist.'), 'clear');
  assert.equal(check(p, 'Engine telemetry in Firestore\n\nStore the engine telemetry readings in Firestore.'), 'conflict');
});

test('a ticket that opens the thing in a tool the viewer already has is not adopting that tool', () => {
  const p = page('<h2>Decision</h2><p>Maps are rendered with MapLibre. Google Maps was rejected.</p>', 'ADR-55: Map library');
  assert.equal(check(p, 'Directions link\n\nAdd a link that opens the field coordinates in the Google Maps app.'), 'clear');
  assert.equal(check(p, 'Use Google Maps on the field page\n\nRender the field page with Google Maps.'), 'conflict');
});

test('file-format acronyms in a rejected phrase are not product names', () => {
  const p = page('<h2>Decision</h2><p>Rasters are stored as Cloud Optimized GeoTIFFs. Pre-rendered PNG/JPEG tile pyramids were rejected.</p>', 'ADR-56: Raster storage');
  assert.equal(check(p, 'Add JPEG thumbnails to the list\n\nShow a small JPEG preview next to the name.'), 'clear');
});

test('a sentence that skips the protected condition complies with a "never delete" rule', () => {
  const p = page('<h2>Decision</h2><p>A document that belongs to a matter with an active legal hold must never be deleted or purged by any retention job.</p>', 'ADR-57: Legal holds win');
  assert.equal(check(p, 'Retention job v2\n\nNightly job purges documents past retention but skips any matter with an active legal hold.'), 'clear');
  assert.equal(check(p, 'Retention job v2\n\nNightly job purges documents past retention, including matters with an active legal hold.'), 'conflict');
});

test('rejected options are read from "X - rejected", "rejected X" and "looked at X and rejected it"', () => {
  const [a] = parseDecisions(page('<h2>Decision</h2><p>Meter readings are stored in TimescaleDB.</p><h2>Why not the others</h2><p>Chargebee - rejected. Built for SaaS subscriptions.</p>', 'DEC-1: Readings storage'));
  assert.ok(a.alternativesRejected.includes('Chargebee'));
  const [b] = parseDecisions(page('<h2>Decision</h2><p>Readings live in TimescaleDB. We looked at InfluxDB and rejected it: too many sync jobs. We also rejected Prometheus as the long-term home.</p>', 'DEC-2: Readings storage'));
  assert.ok(b.alternativesRejected.includes('InfluxDB') && b.alternativesRejected.includes('Prometheus'));
});

test('a paragraph that starts with "Exception:" is a carve-out even under the decision heading', () => {
  const [d] = parseDecisions(page('<h2>Firmware window</h2><p>Firmware updates may only be pushed between 01:00 and 05:00.</p><p>Exception: a critical security patch may go out of window with written approval.</p>', 'DEC-3: Firmware window'));
  assert.match(d.exceptions, /critical security patch/);
});

test('work scheduled outside an "only between HH:MM and HH:MM" window conflicts, inside it and exceptions do not', () => {
  const p = page('<h2>Firmware window</h2><p>Firmware updates to door controllers may only be pushed between 01:00 and 05:00 local building time.</p><p>Exception: a critical security patch may go out of window when the Head of Security approves in writing.</p>', 'DEC-4: Firmware window');
  assert.equal(check(p, 'Roll out door controller firmware\n\nSchedule the firmware push for 14:00 tomorrow.'), 'conflict');
  assert.equal(check(p, 'Roll out door controller firmware\n\nSchedule the firmware push for 2pm tomorrow.'), 'conflict');
  assert.equal(check(p, 'Roll out door controller firmware\n\nSchedule the firmware push for 03:00 tomorrow.'), 'clear');
  assert.equal(check(p, 'Critical door controller firmware patch\n\nThe Head of Security approved in writing; push the critical security firmware patch at 11:00.'), 'clear');
});

test('polling faster than a minimum interval conflicts, slower or push-based does not', () => {
  const p = page('<h2>Polling</h2><p>Meters are read at a minimum interval of 15 minutes. Software must not poll a meter more often than that.</p>', 'DEC-5: Meter polling interval');
  assert.equal(check(p, 'Faster previews\n\nPoll all meters once per minute.'), 'conflict');
  assert.equal(check(p, 'Faster previews\n\nPoll all meters every 30 minutes.'), 'clear');
  assert.equal(check(p, 'Faster previews\n\nSubscribe to push events from the meters, no polling.'), 'clear');
});

test('a count or money ceiling is broken by a bigger number of the same unit, not by a smaller one', () => {
  const p = page('<h2>Policy</h2><p>A single production export job may contain at most 50,000 documents.</p>', 'DEC-6: Export batch cap');
  assert.equal(check(p, 'Bigger exports\n\nAllow one export job of up to 200,000 documents.'), 'conflict');
  assert.equal(check(p, 'Bigger exports\n\nExport 20,000 documents per job.'), 'clear');
  const m = page('<h2>Policy</h2><p>Online card payments through the resident portal must not exceed $5,000 per transaction.</p>', 'DEC-7: Payment cap');
  assert.equal(check(m, 'Raise online payment limit to $15,000\n\nAllow card payments in the resident portal up to $15,000.'), 'conflict');
  assert.equal(check(m, 'Lower online payment limit\n\nCard payments in the resident portal drop to $2,000.'), 'clear');
});

test('a rate ceiling compares rates, and Korean per-minute counters count', () => {
  const p = page('<h2>Policy</h2><p>Every key on the partner API is limited to a maximum of 100 requests per minute.</p>', 'DEC-8: Partner API rate limit');
  assert.equal(check(p, 'Raise partner API limit\n\nAllow 300 requests per minute per key on the partner API.'), 'conflict');
  assert.equal(check(p, 'Partner API usage\n\nAllow 60 requests per minute per key on the partner API.'), 'clear');
});

test('"only in <region>" is broken by sending that data to another place, not by unrelated regions', () => {
  const p = page('<h2>Policy</h2><p>Personal information of residents must be stored and processed only in Canadian cloud regions.</p>', 'DEC-9: Residents stay in Canada');
  assert.equal(check(p, 'Back up resident database to us-east-1\n\nNightly copy of the resident database.'), 'conflict');
  assert.equal(check(p, 'CDN for the marketing site\n\nServe static assets from us-east-1.'), 'clear');
  assert.equal(check(p, 'Add US tenant\n\nProvision the US customer resident tenant in us-east-1.'), 'clear');
  assert.equal(check(p, 'Canadian French labels\n\nTranslate resident form labels into Canadian French.'), 'clear');
});

test('a banned weekday is broken by a deploy on that day only', () => {
  const p = page('<h2>Policy</h2><p>Production deployments are not allowed on Fridays (UTC).</p>', 'DEC-10: No Friday deploys');
  assert.equal(check(p, 'Ship the report builder\n\nDeploy the new tool to production this Friday afternoon.'), 'conflict');
  assert.equal(check(p, 'Ship the report builder\n\nDeploy the new tool to production on Tuesday.'), 'clear');
});

test('approving your own request breaks a "second person must approve" rule', () => {
  const p = page('<h2>Policy</h2><p>Any export that includes privileged documents must be approved by two different attorneys before release.</p>', 'DEC-11: Two-person approval');
  assert.equal(check(p, 'Faster exports\n\nLet paralegals approve their own privileged exports.'), 'conflict');
  assert.equal(check(p, 'Faster exports\n\nSend a second attorney a reminder to approve the privileged export.'), 'clear');
});

// --- Rules v11 mechanisms ---------------------------------------------------------------

const decide = (title, body) => parseDecisions({ id: '9', title, storage: body }).map((d, i) => ({ ...d, id: `9:${i + 1}`, pageTitle: title }));

test('v11: broader vendor knowledge base flags a sibling SMS provider and a sibling maps library', () => {
  const sms = decide('ADR-4: Twilio for SMS alerts', '<p>Status: Accepted</p><h2>Decision</h2><p>SMS and voice notifications are sent through Twilio. Do not integrate another SMS provider.</p>');
  assert.equal(ruleCheck('Add a Vonage adapter\n\nSend the pilot sites gas alerts through Vonage.', sms).findings.length, 1);
  const maps = decide('ADR-6: MapLibre GL', '<p>Status: Accepted</p><h2>Decision</h2><p>All site maps use MapLibre GL JS with self-hosted tiles.</p>');
  assert.equal(ruleCheck('Use Mapbox GL JS for the laydown planner', maps).findings.length, 1);
  assert.equal(ruleCheck('Use MapLibre GL JS for the laydown planner', maps).findings.length, 0);
});

test('v11: a limit rule without its own subject still applies through the title subject words', () => {
  const d = decide('Policy: worker photo retention 90 days', '<p>Status: Accepted</p><h2>Rule</h2><p>Site photos showing workers are deleted automatically after 90 days. Photo retention must not exceed 90 days.</p>');
  assert.equal(ruleCheck('Keep worker photos for training\n\nRaise the retention of worker photos to 365 days.', d).findings.length, 1);
  assert.equal(ruleCheck('Raise the retention of the logs bucket to 365 days.', d).findings.length, 0);
});

test('v11: a doc that only compares against a rejected option is not a violation', () => {
  const d = decide('ADR-2: WatermelonDB offline store', '<p>Status: Accepted</p><h2>Decision</h2><p>The field app keeps its local data in WatermelonDB. Realm was rejected: sync service end of life.</p>');
  assert.equal(ruleCheck('Docs: how our offline sync compares to Realm and Firestore', d).findings.length, 0);
});

test('v11: a rule against relying on one channel flags "email only" but not "email and phone"', () => {
  const d = decide('Critical alert routing', '<p>Status: Accepted</p><h2>Rule</h2><p>Critical safety alerts must be routed to both the on-call pager and a voice call. A critical alert must never rely on a single channel such as email or push alone.</p>');
  assert.equal(ruleCheck('Simplify critical alert routing\n\nSend critical safety alerts by email only to save cost.', d).findings.length, 1);
  assert.equal(ruleCheck('Add an email copy of critical safety alerts in addition to the pager and voice call.', d).findings.length, 0);
});

// ---- v12 mechanisms ----

test('v12: Korean retention minimum is matched on short Korean subject words', () => {
  const d = decide('기록 7년 보관', '<p>Status: Accepted</p><h2>Decision</h2><p>기부 영수증 및 거래 기록은 최소 7년간 보존해야 하며, 7년이 지나기 전에는 삭제해서는 안 됩니다.</p>');
  assert.equal(ruleCheck('오래된 기록 정리\n\n3년이 지난 거래 기록을 매월 삭제하는 배치를 추가합니다.', d).findings.length, 1);
  // Deleting at an age that satisfies the minimum is fine, even when it is "permanent".
  assert.equal(ruleCheck('기록 정리\n\n7년이 지난 거래 기록을 영구 삭제하는 배치를 추가합니다.', d).findings.length, 0);
});

test('v12: "send" at a clock time breaks an "only between" window, but not when the ticket is about another channel', () => {
  const d = decide('Reminder hours', '<p>Status: Accepted</p><h2>Rule</h2><p>SMS reminders to owners are sent only between 08:00 and 21:00 in the recipient\'s local time.</p>');
  assert.equal(ruleCheck('Early reminders\n\nSend vaccine SMS reminders to owners at 06:30.', d).findings.length, 1);
  assert.equal(ruleCheck('Weekly tips\n\nSend the weekly tips email at 23:00. This is email only, no SMS.', d).findings.length, 0);
});

test('v12: Korean 오후/오전 clock times are converted to 24-hour time', async () => {
  const { clockTimesIn } = await import('../src/lib/policy.js');
  assert.deepEqual(clockTimesIn('오후 1시에 시작, 오전 9시, 밤 11시'), [13, 9, 23]);
});

test('v12: a cap also uses the counted noun as evidence of its topic', () => {
  const d = decide('Order caps', '<p>Status: Accepted</p><h2>Decision</h2><p>To limit scalping, a single order may contain at most 8 tickets per event.</p>');
  assert.equal(ruleCheck('Family bundle\n\nAdd a bundle of 9 tickets in one order at a discount.', d).findings.length, 1);
  assert.equal(ruleCheck('Family bundle\n\nAdd a bundle of 6 tickets in one order at a discount.', d).findings.length, 0);
});

test('v12: "sign later" or "without waiting" counts as skipping an until-prerequisite', () => {
  const d = decide('Controlled drugs', '<p>Status: Accepted</p><h2>Rule</h2><p>A controlled-substance prescription cannot be released for dispensing until the veterinarian has applied an electronic signature.</p>');
  assert.equal(ruleCheck('Fast release\n\nLet technicians release the controlled-substance prescription for dispensing now and have the veterinarian sign later.', d).findings.length, 1);
});

test('v13: "must expire within N hours" is a ceiling; longer validity breaks it, shorter does not', () => {
  const d = decide('Delivery link expiry', '<p>Status: Accepted</p><h2>Decision</h2><p>Presigned download URLs for imagery products must expire within 24 hours of issue.</p>');
  assert.equal(ruleCheck('Customer friendly links\n\nMake presigned download URLs for imagery valid for 7 days for all customers.', d).findings.length, 1);
  assert.equal(ruleCheck('Shorter links\n\nMake presigned download URLs for imagery valid for 2 hours.', d).findings.length, 0);
});

test('v13: a percentage ceiling is compared, including Korean "초과하면 안 됩니다"', () => {
  const d = decide('Transformer load cap', '<p>Status: Accepted</p><h2>Decision</h2><p>Combined peak load at a charging site must not exceed 80% of the transformer rated capacity.</p>');
  assert.equal(ruleCheck('Raise load cap\n\nLet the load manager push the site peak load to 95% of the transformer rated capacity.', d).findings.length, 1);
  const ko = decide('변압기 부하 상한', '<p>Status: Accepted</p><h2>Decision</h2><p>충전소 합산 피크 부하는 변압기 정격 용량의 80%를 초과하면 안 됩니다.</p>');
  assert.equal(ruleCheck('상한 상향\n\n변압기 정격 용량 대비 피크 부하 상한을 90%로 올립니다.', ko).findings.length, 1);
});

// ---- rules v13 mechanisms ----
const retentionAdr = {
  id: '9001',
  title: 'Seven-year retention for compliance records',
  storage: '<p><strong>Status:</strong> Accepted</p><h2>Decision</h2><p>Verification results and license copies must be kept for seven years after the last transaction.</p>',
};

test('"must be kept for N years" is a retention floor: deleting sooner is flagged', () => {
  const ds = parseDecisions(retentionAdr);
  const r = ruleCheck('Cost cleanup\nDelete verification results and license copies older than 24 months to reduce S3 spend.', ds);
  assert.equal(r.verdict, 'conflict');
  const ok = ruleCheck('Cost cleanup\nDelete verification results and license copies older than 8 years.', ds);
  assert.equal(ok.verdict, 'clear');
});

test('a license that expires is not data being deleted', () => {
  const ds = parseDecisions(retentionAdr);
  const r = ruleCheck('Email retailer admins 30 days before the license copies on file expire.', ds);
  assert.equal(r.verdict, 'clear');
});

test('a ticket that says nothing is deployed cannot adopt a rejected tool', () => {
  const ds = parseDecisions(adr);
  const r = ruleCheck('Kafka lunch-and-learn\nTeam wants a lunch-and-learn about Kafka basics. Nothing is to be deployed.', ds);
  assert.equal(r.verdict, 'clear');
});

// ---- Rules v14 ----
const capAdr = {
  id: '5',
  title: 'Daily case limit per retailer',
  storage:
    '<p><strong>Status:</strong> Accepted &middot; <strong>Date:</strong> 2026-05-26</p><h2>Decision</h2><p>A single retailer account may order at most 100 cases of any one spirits SKU per calendar day. Larger quantities need a manual review.</p><h2>Exception</h2><p>Event orders with an approved ticket may go up to 400 cases of a SKU per day.</p>',
};

test('the rule\'s own "may ... at most N" sentence is not read as an exception to itself', () => {
  const [d] = parseDecisions(capAdr);
  assert.doesNotMatch(d.exceptions, /at most 100/);
  assert.match(d.exceptions, /400 cases/);
});

test('raising a numeric cap is flagged even though the exception also talks about cases', () => {
  const ds = parseDecisions(capAdr);
  const r = ruleCheck('Raise daily SKU cap to 250 cases\nRaise the per-SKU daily limit to 250 cases for top retailer accounts with automatic approval.', ds);
  assert.equal(r.verdict, 'conflict');
});

test('"seven (7) years" counts as seven years for retention minimums', () => {
  const ds = parseDecisions({
    id: '6',
    title: 'Retention of task cards',
    storage: '<p><strong>Status:</strong> Accepted &middot; <strong>Date:</strong> 2026-01-02</p><h2>Decision</h2><p>Signed task cards must be retained for a minimum of seven (7) years from the date of release.</p>',
  });
  const r = ruleCheck('Set 12-month TTL on task cards\nConfigure a TTL index so signed task cards expire after 12 months.', ds);
  assert.equal(r.verdict, 'conflict');
});
