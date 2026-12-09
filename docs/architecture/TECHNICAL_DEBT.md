# Technical Debt and Risk Register — Telemedicine Platform V2

**Status:** Initial register based on reported prototype history and target architecture. Items must be verified against the repository.

## 1. Reported legacy issues reviewed by static audit

| ID | Issue | Reported impact | Required investigation | Status |
|---|---|---|---|---|
| TD-001 / TCID2 | Clinical notes fail to persist consistently on consultation closure | Potential loss or inconsistency of clinical documentation | Trace save/close lifecycle, transactions, service calls, retries and UI acknowledgement | Partially verified by static source inspection; not runtime reproduced |
| TD-002 / TCID3 | Patient calendar does not consistently hydrate appointments | Patient may see incomplete or stale schedule | Trace API, IDs, date ranges, timezone and frontend state | Partially verified by static source inspection; not runtime reproduced |
| TD-003 / TCID4 | Clinician calendar does not consistently hydrate appointments | Clinician may see incomplete or stale schedule | Trace practitioner mapping, API filters, timezone and frontend state | Partially verified by static source inspection; not runtime reproduced |

## 2. Architecture and migration risks

| ID | Risk | Why it matters | Mitigation / evidence required |
|---|---|---|---|
| R-001 | Multiple legacy databases and service-owned identifiers | Migration may create orphaned or mismatched records | Full schema/ID map, reconciliation, rollback |
| R-002 | Cross-service clinical state updates | Partial failure can leave encounter and note inconsistent | Define transaction boundary and outbox pattern |
| R-003 | Premature microservice extraction | Operational and distributed transaction complexity | Modular monolith first; extract only with evidence |
| R-004 | Offline clinical data conflict | Silent overwrite can harm care continuity | Versioned data and human reconciliation |
| R-005 | Browser local storage exposure | Sensitive patient information may be exposed on shared/lost devices | Data minimisation, avoid caching notes, threat model |
| R-006 | AI output mistaken for verified clinical fact | Patient safety and accountability risk | Human approval, provenance, evaluation and fallback |
| R-007 | Event duplication or delay | Duplicate appointments, notifications or payments | Idempotency, event IDs, retries and reconciliation |
| R-008 | Payment timeout ambiguity | Incorrect appointment/payment state | Provider status verification and webhook reconciliation |
| R-009 | Audit log assumed immutable | Tampering or privileged alteration may go undetected | Restricted access, integrity controls and external retention |
| R-010 | Compliance claims made too early | Features alone do not establish regulatory compliance | Scope legal, privacy and clinical safety assessments |
| R-011 | Kubernetes and cloud cost overestimated | Operational burden and unplanned spend | Pilot, measure workload and model costs |
| R-012 | Technology learning scope overwhelms delivery | Core workflows remain unfinished | Keep advanced workstreams isolated and phase-gated |

## 3. Debt entry template

For each newly discovered item:

- **ID:**
- **Title:**
- **Component/domain:**
- **Description:**
- **Evidence:**
- **Status:** verified / partially verified / inferred / unknown
- **Severity:** critical / high / medium / low
- **Likelihood:**
- **Impact:**
- **Workaround:**
- **Recommended resolution:**
- **Owner:**
- **Target phase:**
- **Acceptance criteria:**

## 4. Severity guidance

- **Critical:** credible risk of patient harm, unauthorised disclosure, unrecoverable data loss or material financial/security compromise.
- **High:** major workflow failure, data inconsistency or exploitable security weakness.
- **Medium:** significant usability, maintainability or operational problem with a workaround.
- **Low:** limited impact or cosmetic/structural improvement.

Severity must be assigned from evidence and context, not assumed from the issue title.
