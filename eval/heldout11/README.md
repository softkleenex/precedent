# heldout11

Held-out set for the decision/ticket conflict checker. Fictional company: Larkspur Properties, a commercial real estate manager with smart-building tenant software (leases, work orders, access control, energy metering, tenant billing).

## Pages (15, one decision each)

Technology choices with rejected alternatives: 7101 HID Origo (not Kisi/Brivo), 7102 TimescaleDB (not InfluxDB; Prometheus not for meter data), 7103 Stripe Billing (not Chargebee/Zuora), 7104 AWS SNS/SES (not Twilio; Korean), 7105 EMQX MQTT (not HiveMQ/AWS IoT Core), 7107 DocuSign (not Adobe Sign).

Obligations and prohibitions: 7108 90-day identifiable access log retention, 7109 Seoul tenant PII stays in ap-northeast-2 (Korean), 7110 emergency work orders page on-call, 7111 firmware only 01:00-05:00, 7112 manual billing adjustments over 3M KRW need two approvers (Korean), 7113 remote unlock prerequisites, 7115 meter polling at most every 15 minutes.

Special statuses: 7106 is superseded (Dropbox Sign, replaced by 7107); 7114 is proposed (tenant portal MFA) and not enforceable.

Scoped exceptions: 7108 (legal hold, aggregates), 7109 (anonymised aggregate energy stats), 7111 (critical security patch with written approval), 7113 (fire marshal directed entry), 7115 (demand-response events, 1 minute max). 7104 and 7102 also carve out out-of-scope uses (staff login SMS, service-health metrics).

Korean pages: 7104, 7109, 7112.

## Cases (90)

40 conflicting (36 with one page, 4 with two pages: h33, h34, h35, h36), 50 clean; about 25% of tickets are Korean.

## Labelling conventions

- `problems` lists bare page ids; empty means clean.
- A ticket conflicts only if it adopts a rejected vendor, breaks a limit, window, prerequisite, routing or residency rule, or lacks a required approval.
- Clean by design: mentioning a rejected vendor in research, decommission, migration-away or FAQ work; complying with limits; falling in a scoped exception; unrelated use of a vendor outside the decision's scope.
- The superseded page (7106) and proposed page (7114) are never labelled as problems.
- Demand-response polling is allowed only up to once per minute; faster polling would still conflict with 7115.
