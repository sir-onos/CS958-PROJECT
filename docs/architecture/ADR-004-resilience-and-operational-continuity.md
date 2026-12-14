# ADR-004 — Resilience and Operational Continuity

**Status:** Tiered baseline accepted; recovery targets unvalidated  
**Date:** 14 December 2026

## Context
Threats include provider/network outages, infrastructure faults, stolen credentials, ransomware and data corruption. Resilience must match clinical/operational criticality and system maturity. Replication is not backup; corruption may propagate to replicas.

## Decision

### Now — development and walking skeleton
- Bounded connection/request timeouts.
- Safe retries with exponential backoff/jitter.
- Idempotency for retried operations.
- Transactional outbox where durable asynchronous hand-off is required.
- Health/readiness endpoints.
- Structured logs, correlation IDs and sensitive-data redaction.
- Automated encrypted database backups with documented retention/access.
- At least one successful restore test into a clean environment, with evidence recorded.

Never blindly retry non-idempotent operations or log secrets/clinical payloads.

### Before pilot
PITR where supported; actionable monitoring/alerts; justified circuit breakers for external adapters; incident/DR runbooks; tested recovery; dependency/secret scanning; manual clinical/operational continuity procedures.

### Before wider deployment
Assess multi-AZ application/database deployment, isolated recovery copies, DR drills, network segmentation, security monitoring, capacity and staffing from clinical/operational risk. Bulkheads are not a blanket early requirement for a small monolith; begin with timeouts and bounded concurrency.

## Graceful degradation
Email/SMS failure must not block clinical-record access. AI failure must not block core care. Payment-provider failure must not corrupt invoices/records. Video failure must not corrupt consultation state; use an approved alternative or rescheduling process. Provider failure must not cascade into unrelated modules. Define manual downtime procedures.

## Recovery objectives
RPO/RTO remain unvalidated. Provisional working assumptions may size initial backup/restore design but must be labelled unvalidated. Final values derive from clinical safety and business impact assessment. A development restore test does not prove production recovery.

## Acceptance evidence
Clean-checkout CI; module-boundary violation fails CI; backup/retention documented; one restore test passes with date/environment/result; implemented adapters have failure tests. Claims cannot exceed demonstrated evidence.
