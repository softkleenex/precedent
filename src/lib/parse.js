// Deterministic decision extraction from Confluence storage format.
// No LLM: we read the structure people already use for ADRs and meeting notes
// (Status/Date lines, "Decision" sections, "Alternatives considered", "Revisit when",
// "Decision:" bullets). Every field is copied from the page, so nothing is invented.

import { storageToText } from './text.js';
import { mentionedTechs } from './tech.js';

const DECISION_HEADING = /^(?:the\s+|our\s+)?(decision|decisions|outcome|resolution|policy|rule|rules|standard|standards|guideline|guidelines|requirement|requirements|결정|결정 사항|결론|정책|규칙|원칙|기준)(?=[\s:：.]|$)/i;
const ALTERNATIVES_HEADING = /(alternative|options considered|considered|rejected|why not|other options|기각|대안)/i;
const REVISIT_HEADING = /^(revisit|재검토)/i;
const CONSEQUENCES_HEADING = /^(consequences|implications|notes|결과|영향)/i;
// A section titled "Exceptions" / "Scope" / "예외" holds carve-outs even when its sentences use no modal word.
const EXCEPTION_HEADING = /^(exceptions?|carve-?outs?|out of scope|exemptions?|예외|적용 제외)(?=[\s:：.]|$)/i;
// Inside an exceptions section, a sentence that restates a prohibition or narrows the exception is not itself a carve-out.
// "may ... at most N" / "no more than N" / "maximum of N" / "최대 N": a ceiling stated as part of the rule.
const RULE_CEILING = /\b(?:at most|no more than|not more than|maximum of|a maximum of|capped at)\b|최대/i;
const NOT_A_CARVEOUT = /\b(?:must not|may not|must never|never|not allowed|(?:does|do|did) not (?:cover|apply)|doesn't (?:cover|apply)|no exception)\b|않는다|않습니다|금지|아니다/i;
// Sentences that state an obligation, prohibition or limit (used when a page has no explicit "Decision" section).
const NORMATIVE = /\b(?:must|must not|may not|shall|never|cannot|can't|not allowed|is capped|are capped|capped at|at most|no more than|at least|required|requires?|prohibited|forbidden|only)\b|반드시|해야|없습니다|않습니다|금지|최대|이상|이내|불가/i;
// Background sections explain a rule but are not the rule.
const RATIONALE_HEADING = /^(why|rationale|background|context|motivation|이유|배경)(?=[\s:：.]|$)/i;
const DECISION_LINE = /^(decision|decided|agreed|결정)\s*[:：-]\s*/i;

/** Split storage XHTML into a flat list of blocks: headings, paragraphs and list items. */
export function blocks(storage = '') {
  const out = [];
  const re = /<(h[1-6]|p|li)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let m;
  while ((m = re.exec(storage))) {
    // Skip list items that only wrap nested lists (their children are matched separately).
    const inner = m[2].replace(/<(ul|ol)[\s\S]*<\/\1>/gi, '');
    const text = storageToText(inner).replace(/\s+/g, ' ').trim();
    if (text) out.push({ type: m[1].toLowerCase().startsWith('h') ? 'h' : m[1].toLowerCase(), text });
  }
  return out;
}

/** Split text into sentences, keeping the original wording. */
export function sentences(text = '') {
  // Split after . ! ? only when followed by whitespace, so "Node.js" and "3.13" stay intact.
  return text
    .split(/(?<=[.!?。])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function firstMatch(re, text) {
  const m = text.match(re);
  return m ? m[1].trim() : '';
}

/** Options the text explicitly rules out, e.g. "We will not introduce MongoDB", "Kafka was rejected". */
export function rejectedIn(text = '') {
  const found = [];
  const patterns = [
    /\b(?:will not|won't|do not|don't|does not|decided not to|must not|never|not)\s+(?:introduce|use|offer|adopt|store|build|add|run|allow|implement|host|maintain)\s+([^.;,:]+?)(?=\s+(?:or any|for|to|because|in|on|unless)\b|[.;,:]|$)/gi,
    // "We will not call Firebase Cloud Messaging directly": any verb after a firm "will not".
    /\b(?:will not|won't|decided not to|agreed not to)\s+(?!be\b|have\b|need\b)[a-z]+\s+([^.;,:]+?)(?=\s+(?:or any|for|to|because|in|on|unless|directly|anymore)\b|[.;,:]|$)/gi,
    // "We are not adopting LaunchDarkly, Split or Optimizely", "We do not build new HL7 v2 interfaces, flat-file exports or SFTP feeds"
    /\b(?:are not|aren't|is not|not|no longer|will not|won't|do not|don't)\s+(?:adopting|using|building|adding|introducing|running|offering|allowing|integrating|implementing|hosting|maintaining|writing|add|build|use|introduce|integrate|run|offer|allow|adopt|implement|host|maintain|write)\s+((?:[^.;:—]+?,\s*)*[^.;:—]+?\s+or\s+[^.;:—,]+?)(?=\s+(?:for|because|unless|in new|anymore)\b|[.;:—]|$)/gi,
    /\b([A-Z][\w.+/-]*(?:\s+[A-Z][\w.+/-]*)?)\s+(?:was|were|is|are)\s+(?:rejected|superseded|ruled out|deprecated)\b/g,
    /\b(?:rather than|instead of)\s+([^.;,]+)/gi,
    // "Proctorio is removed by the end of term", "X is being retired"
    /\b([A-Z][\w.+-]*)\s+(?:is|are|will be)\s+(?:being\s+)?(?:removed|retired|sunset|decommissioned|phased out|deprecated|dropped)\b/g,
    // Korean: "SendGrid는 6월 말까지 제거하고"
    /\b([A-Z][\w.+-]*)(?:은|는|을|를)\s*[^.,]{0,20}?(?:제거|폐기|퇴출|중단)/g,
    // Korean: "OneSignal, Airship은 도입하지 않는다"
    /([A-Za-z][\w .,/+-]*?)\s*(?:은|는|을|를)?\s*(?:도입하지|사용하지|쓰지|채택하지)\s*않/g,
  ];
  for (const re of patterns) {
    let m;
    while ((m = re.exec(text))) found.push(m[1].trim());
  }
  // Verb-first and label-style rejections of a single named option:
  //   "We also rejected Prometheus as the long-term home", "Chargebee - rejected. Built for SaaS…",
  //   "HiveMQ (hosted or enterprise): rejected on licence cost", "We looked at InfluxDB and rejected it".
  const NAME_RE = '[A-Z][\\w.+/-]*(?:\\s+[A-Z0-9][\\w.+/-]*){0,2}';
  const NOT_NAMES = /^(?:We|The|It|This|That|Both|All|Status|Decision|Rule|Why|They|Our|Option|Options)$/;
  const nameFilter = (n) => !NOT_NAMES.test(n.split(/\s+/)[0]);
  const verbFirst = new RegExp(`\\b(?:rejected|ruled out|turned down|passed on|dismissed)\\s+(${NAME_RE})`, 'g');
  const labelStyle = new RegExp(`(${NAME_RE})\\s*(?:\\([^)]*\\))?\\s*[-–—:]\\s*(?:rejected|not chosen|ruled out|declined)\\b`, 'g');
  const lookedAt = new RegExp(`\\b(?:looked at|considered|evaluated|compared|reviewed|tried|piloted)\\s+(${NAME_RE})\\s+and\\s+(?:rejected|ruled out|dismissed|turned down)\\b`, 'g');
  for (const re of [verbFirst, labelStyle, lookedAt]) {
    let m;
    while ((m = re.exec(text))) if (nameFilter(m[1])) found.push(m[1].trim());
  }
  // Lists of named options turned down together: "Azure Blob Storage and Google Cloud Storage were considered and
  // rejected", "Shift Technology and FRISS were both evaluated and rejected", "We evaluated Camunda 8 and AWS Step
  // Functions and chose neither", "Google Document AI와 ABBYY FlexiCapture는 검토 후 기각했다".
  const NAME = /^(?:the\s+)?[A-Z][\w.+/-]*(?:\s+[A-Z0-9][\w.+/-]*){0,3}$/;
  const trailingNames = (chunk) => {
    const parts = chunk.split(/\s*,\s*(?:and\s+|or\s+)?|\s+and\s+|\s+or\s+|\s*(?:와|과)\s+/);
    const names = [];
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i].trim().replace(/^(?:both|either|neither)\s+/i, '');
      if (!NAME.test(p)) break;
      names.unshift(p.replace(/^the\s+/, ''));
    }
    return names;
  };
  const listPatterns = [
    /([^.;:]{3,120}?)\s+(?:was|were)\s+(?:both\s+|all\s+)?(?:(?:considered|evaluated|reviewed|assessed|piloted|tried|trialled|compared)\s+and\s+)?(?:rejected|ruled out|turned down)\b/g,
    /\b(?:evaluated|considered|looked at|compared|reviewed|tried)\s+([^.;:]{3,120}?)\s+and\s+(?:chose|picked|selected|went with)\s+(?:neither|none)\b/gi,
    /([A-Za-z][A-Za-z0-9 .+/-]*(?:\s*(?:와|과|,)\s*[A-Za-z][A-Za-z0-9 .+/-]*)*)(?:은|는|을|를)\s*[^.]{0,15}?(?:기각|채택하지 않)/g,
  ];
  for (const re of listPatterns) {
    let m;
    while ((m = re.exec(text))) found.push(...trailingNames(m[1].replace(/\s*(?:와|과)\s*(?=[A-Za-z])/g, ' and ')));
  }
  // "We will not host grower imagery in any third-party imagery platform" rejects the pairing, not the imagery itself:
  // keep the whole phrase so unrelated work about "imagery" is not flagged.
  const qualified = [...text.matchAll(/\b(?:will not|won't|do not|don't|must not|never)\s+(?:introduce|use|store|add|run|host|keep|send|put|publish|upload)\s+([^.;,:]+?)\s+(in|on|with|via|to)\s+(any\s+[^.;,:]+)/gi)];
  for (const q of qualified) {
    const bare = q[1].trim();
    for (let i = found.length - 1; i >= 0; i--) if (found[i] === bare) found.splice(i, 1);
    found.push(`${bare} ${q[2]} ${q[3].trim()}`);
  }
  // "passwords or build our own login" -> ["passwords", "our own login"]
  return found
    // "a second payment processor such as Adyen or Braintree this year" -> "Adyen or Braintree"
    .map((f) => f.replace(/^.*\bsuch as\s+/i, '').replace(/\s+(?:this|next) (?:year|quarter|month|sprint)\b.*$|\s+for now\b.*$|\s+anymore\b.*$/i, ''))
    .flatMap((f) => f.split(/\s+or\s+|,\s*/))
    // "dashboard tiles on Apache Druid" -> "Apache Druid"; "on a Snowflake account we operate" -> "Snowflake account"
    .map((f) => (/\s+on\s+(?:an?\s+)?[A-Z]/.test(f) ? f.replace(/^.*?\s+on\s+(?:an?\s+)?/, '') : f))
    .map((f) => f.replace(/^(?:on|in|with|or|and)\s+(?:an?\s+)?/i, '').replace(/^(?:ship|build|run|use)\s+/i, '').replace(/\s+(?:we operate|ourselves|ourself)$/i, ''))
    .map((f) => f.replace(/^(?:build|store|use|run|add|offer|introduce|any other)\s+/i, '').trim())
    .filter((f, i, all) => !/^(?:an?|the|our|we|it)$/i.test(f) && !(!/[A-Z]/.test(f) && all.some((g) => g !== f && /[A-Z]/.test(g) && text.includes(`${f} on`))))
    .filter(Boolean);
}

/** "no new C code", "not Kafka", "instead of Redux": the option is ruled out, not chosen. */
function negatedIn(text, alias) {
  const a = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (new RegExp(`\\b(no|not|never|without|instead of|rather than|won't|will not|don't|do not)\\s+(?:\\w+\\s+){0,2}${a}`, 'i').test(text)) return true;
  // "never stored anywhere other than Vault: not in Postgres, Redis, logs or files" — every item of the list is ruled out.
  return new RegExp(`\\b(?:not|never|no)\\s+(?:in|on|to|via|with|into)\\s+[^.;]*?\\b${a}\\b`, 'i').test(text) ||
    new RegExp(`${a}[^.;]{0,30}(?:은|는|을|를)?\\s*(?:도입하지|사용하지|쓰지)\\s*않`, 'i').test(text);
}

/**
 * Extract decisions from one page.
 * @returns {object[]} decision records (without id/page fields)
 */
export function parseDecisions(page) {
  const bs = blocks(page.storage || '');
  const fullText = bs.map((b) => b.text).join('\n');

  const pageStatus = /status\s*[:：]?\s*superseded|superseded by/i.test(fullText)
    ? 'superseded'
    : /status\s*[:：]?\s*(proposed|draft)|\bproposed\b.*not yet agreed/i.test(fullText)
      ? 'proposed'
      : 'accepted';
  const date = firstMatch(/\b(?:date|날짜)\s*[:：]?\s*(\d{4}-\d{2}-\d{2})/i, fullText) || firstMatch(/^(\d{4}-\d{2}-\d{2})/, page.title) || (page.createdAt || '').slice(0, 10);

  // Walk the blocks, remembering which section we're in.
  let section = '';
  const decisionParas = [];
  const decisionItems = [];
  const alternatives = [];
  const revisit = [];
  const consequences = [];
  const exceptionBlocks = [];
  for (const b of bs) {
    if (b.type === 'h') {
      section = b.text;
      continue;
    }
    // A paragraph that opens with "Exception: …" is a carve-out even when it sits under the decision heading.
    if (!EXCEPTION_HEADING.test(section) && EXCEPTION_HEADING.test(b.text)) exceptionBlocks.push(b.text);
    if (EXCEPTION_HEADING.test(section) && b.type !== 'h') {
      exceptionBlocks.push(b.text);
    } else if (DECISION_LINE.test(b.text)) {
      decisionItems.push(b.text.replace(DECISION_LINE, ''));
    } else if (DECISION_HEADING.test(section)) {
      (b.type === 'li' ? decisionItems : decisionParas).push(b.text);
    } else if (ALTERNATIVES_HEADING.test(section)) {
      alternatives.push(b.text);
    } else if (REVISIT_HEADING.test(section)) {
      revisit.push(b.text);
    } else if (CONSEQUENCES_HEADING.test(section)) {
      consequences.push(b.text);
    }
  }

  // Inline "Revisit if/when …" sentences anywhere count too.
  const headings = new Set(bs.filter((b) => b.type === 'h').map((b) => b.text.trim()));
  for (const s of sentences(fullText)) {
    if (/^revisit\b/i.test(s) && !headings.has(s.trim()) && !revisit.includes(s)) revisit.push(s);
  }

  // Alternatives section items look like "MongoDB: rejected. …" → take the name before the colon/dash.
  const altNames = alternatives
    .filter((a) => /reject|not chosen|ruled out|기각/i.test(a) || ALTERNATIVES_HEADING.test(section))
    .map((a) => a.split(/[:：–—-]\s|\s+\(|\s+was\b|\s+is\b/)[0].trim())
    .filter((a) => a && a.length <= 40);

  const titleRejected = firstMatch(/,?\s+not\s+([^,]+)$/i, page.title);
  // Carve-outs only: "Internal tools may …", "… except vendored SDKs". A rule like "X is not allowed" is not an exception.
  const scopeSentences = (text) =>
    sentences(text)
      .filter((s) => /\b(may|except|exception|unless|exempt|allowed|still|internal|out of scope|does not apply|remains? (?:fine|ok|okay|acceptable|allowed)|is (?:fine|ok|okay) (?:for|to))\b|예외|허용/i.test(s))
      // A sentence that states the rule's own ceiling ("A retailer may order at most 100 cases") uses "may" to grant the
      // capped amount, not to carve anything out; only an explicit exception word keeps it as a carve-out.
      .filter((s) => !(RULE_CEILING.test(s) && !/\b(except|exception|unless|exempt|out of scope|does not apply)\b|예외|제외/i.test(s)))
      // A prohibition ("No other service may integrate …", "X is not allowed") is the rule itself, not a carve-out.
      .filter((s) => !(/\b(not allowed|never allowed|may not|must not|never)\b/i.test(s) || /^\s*no\b/i.test(s) || /\bno\s+(?:new\s+)?\w+(?:\s+\w+)?\s+may\b/i.test(s) || /허용하지 않|허용되지 않|금지|불가/.test(s)) || /\b(except|unless)\b|예외/i.test(s))
      .map((s) => {
        const m = s.match(/\b(?:except(?: for)?|unless|other than)\b\s*(.+)$/i);
        return m ? `Exception: ${m[1]}` : s;
      });

  const make = (rawText, title, extraRejected = []) => {
    const text = rawText.charAt(0).toUpperCase() + rawText.slice(1);
    const quote = sentences(text).slice(0, 2).join(' ');
    const negatedTechs = mentionedTechs(text).filter((t) => negatedIn(text, t.alias)).map((t) => t.name);
    const rejected = [...new Set([...rejectedIn(text), ...extraRejected, ...negatedTechs].map((r) => r.replace(/^(?:a|an|the)\s+/i, '').trim()))].filter(
      (r) => r.length > 1 && r.length <= 60
    );
    return {
      title,
      decision: sentences(text)[0] || text,
      // Full decision text (clipped) so obligation rules in later sentences are checked too.
      body: text.length > 1500 ? text.slice(0, 1500) : text,
      alternativesRejected: rejected,
      rationale: sentences(fullText).find((s) => /\bbecause\b|rationale|이유|때문/i.test(s)) || '',
      status: pageStatus,
      date,
      quote,
      exceptions: [...scopeSentences(text), ...consequences.flatMap(scopeSentences), ...exceptionBlocks.flatMap((b) => sentences(b)).filter((x) => !NOT_A_CARVEOUT.test(x))].join(' '),
      revisitWhen: revisit.join(' '),
      chosen: mentionedTechs(sentences(text)[0] || text)
        .filter((t) => !negatedIn(sentences(text)[0] || text, t.alias))
        .map((t) => t.name),
      keywords: mentionedTechs(`${page.title} ${text}`).map((t) => t.name),
    };
  };

  const cleanTitle = page.title.replace(/^(ADR|RFC)[-\s]?\d+\s*[:：-]\s*/i, '').replace(/\s*\(old\)\s*/i, '');
  const out = [];
  if (decisionParas.length) {
    out.push(make(decisionParas.join(' '), cleanTitle, [...altNames, ...(titleRejected ? [titleRejected] : [])]));
  }
  for (const item of decisionItems) {
    // Title: the first clause of the bullet, kept short enough to scan in a table.
    const clause = item.split(/;|,\s+(?:and|so|because)\b/)[0].replace(/[.;]$/, '');
    const title = clause.length > 70 ? `${clause.slice(0, 67).replace(/\s+\S*$/, '')}…` : clause;
    out.push(make(item, title.charAt(0).toUpperCase() + title.slice(1)));
  }
  // Fallback for pages that state their rule in plain prose with no "Decision" heading (policy pages, FAQs, handbooks):
  // the normative sentences of an accepted page, outside Exceptions/Why/Notes sections, form the decision.
  if (!out.length && pageStatus === 'accepted') {
    const prose = [];
    let sec = '';
    for (const b of bs) {
      if (b.type === 'h') {
        sec = b.text;
        continue;
      }
      if (EXCEPTION_HEADING.test(sec) || CONSEQUENCES_HEADING.test(sec) || ALTERNATIVES_HEADING.test(sec) || REVISIT_HEADING.test(sec) || RATIONALE_HEADING.test(sec)) continue;
      if (/^(?:status|author|owner|policy owner|decided|last reviewed|상태|담당|Q\s*:)/i.test(b.text)) continue;
      if (NORMATIVE.test(b.text)) prose.push(b.text.replace(/^A\s*:\s*/, ''));
    }
    if (prose.length) out.push(make(prose.join(' '), page.title.replace(/^(?:FAQ|Policy|Standard)\s*:\s*/i, '')));
  }
  return out;
}
