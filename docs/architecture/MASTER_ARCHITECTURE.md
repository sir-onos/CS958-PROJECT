# Master Architecture — Telemedicine Platform V2

**Status:** Strategic target architecture and current implementation guardrails  
**Initial market:** United Kingdom  
**Later market:** Nigeria, subject to separate market-specific assessment  
**Near-term milestone:** January 2027 — working foundation and one complete tested workflow; not a production launch.

## 1. Product vision

Build a robust, mobile-first, API-first, AI-enabled and interoperable healthcare platform that can evolve beyond the original MSc telemedicine prototype. The long-term ambition includes patient and clinician workflows, clinical documentation, pharmacy, billing, healthcare integrations, AI assistance, FHIR interoperability, offline resilience and support for multiple markets.

**Scaling down the first release means sequencing the work, not abandoning the vision.** Java/Spring Boot is the chosen starting implementation for the core transactional platform. It is not a ceiling on future languages, services or deployment architecture.

The project is largely solo and part-time. The developer is learning Java/Spring Boot through implementation. Codex should explain meaningful code, tests, trade-offs and failure modes while helping deliver working software. Budget and deployment scale are not yet fixed; prefer low-cost local development and evidence-led infrastructure choices.

## 2. Architectural principles

1. Healthcare workflows and patient safety come before technology demonstrations.
2. Preserve the legacy implementation as a reference; audit before migration or deletion.
3. Deliver complete vertical workflows rather than disconnected technology demos.
4. Core transactional workflows must run without optional AI, Rust, Redis, brokers, video or payment providers.
5. Use a modular monolith first, with enforceable boundaries and clear ownership.
6. Tenant ownership, patient identity/MPI, consent and audit are foundational.
7. Keep internal domain models distinct from external API, event and FHIR representations.
8. Keep specialist providers behind adapters and preserve exit options.
9. AI output is untrusted and requires authorised human review before clinical write-back.
10. Design for failure and graceful degradation; do not claim resilience or compliance without evidence.
11. Retain the long-term platform capabilities in this document and roadmap even when they are not Release 1 scope.

## 3. Target-state overview

```text
Patient PWA / Clinician Console / Admin Portal / Future Native Mobile
                              |
                    API Gateway / Versioned APIs
                              |
                  Java + Spring Boot Core
                    Modular Monolith
                              |
     Identity | MPI/Patients | Scheduling | Consultations
     Clinical | Pharmacy | Billing | Operations | Consent/Audit
                              |
             PostgreSQL — core system of record
                              |
        Transactional Outbox / Versioned Domain Events
                              |
      Optional event transport (later: Kafka/Redpanda)
                              |
   +----------------+----------------+------------------+
   | Python AI      | FHIR Exchange  | Rust Edge/Sync   |
   | RAG/evaluation  | Mapping/valid. | Offline/telemetry|
   +----------------+----------------+------------------+
                              |
 Video / Payments / Notifications / Object Storage /
 Labs / Pharmacy partners / External healthcare systems
                              |
       Cloud, observability, security, recovery, operations
```

This is a strategic target, not a claim that these components exist or must be deployed together. The first implementation is a much smaller subset.

## 4. Current implementation baseline — build now

### Backend
- Java + Spring Boot modular monolith.
- PostgreSQL as authoritative transactional store.
- Spring Security, Bean Validation, JUnit 5, Testcontainers, OpenAPI and one migration tool (Flyway or Liquibase).
- Spring Modulith verification and ArchUnit tests enforce module boundaries.
- Exact supported versions are pinned during the initial setup and recorded.

### Modules
1. Identity and access
2. Patients and MPI
3. Scheduling
4. Consultations
5. Clinical records
6. Pharmacy
7. Communication/notifications
8. Operations/organisations
9. Billing records

Implement only modules needed for the current vertical slice. Each module owns its domain model and writes. Cross-module interaction uses public application interfaces or explicit event contracts. Avoid cycles and direct cross-module table writes.

### Frontend
One React web application with role-aware patient, clinician and admin route areas. Patient experience is mobile-first and PWA-capable; clinician experience is desktop-first and tablet-capable. Keep APIs versioned and described with OpenAPI. A future React Native/Expo app can reuse the API contracts; it is not a Release 1 dependency.

### Database
PostgreSQL is authoritative for core transactions. Prefer schemas per module where practical and document table ownership. Evaluate separate database roles/grants; a shared app role is a documented initial limitation, not a security boundary. Use migrations and synthetic data.

## 5. Foundations that cannot be postponed

### Tenancy
Every tenant-owned row has explicit ownership, normally `tenant_id`; document global-data exceptions. Tenant context is derived from authenticated server-side membership. Deny cross-tenant access by default and test it. Physical isolation strategy (shared schema, schema per tenant, database per tenant) can be selected later. Evaluate PostgreSQL RLS as defence in depth.

### Patient identity / MPI
Separate internal patient IDs from external identifiers and assigning authorities. Preserve validity and provenance. Support duplicate warnings and controlled linking/merge/unmerge history. Never auto-merge uncertain matches. Do not assume NHS number is always present, valid or sufficient.

### Consent
Model subject, purpose/scope, status, capture time, evidence/provenance, responsible actor and withdrawal history as appropriate. Consent is distinct from authentication and role permissions. Presence in a consultation does not grant access to the clinical record. Recording/transcription is off by default and requires appropriate consent and governance.

### Audit
Shared audit infrastructure is mandatory for in-scope access and changes. Record actor, action, timestamp, tenant, resource reference, outcome and context where appropriate. Avoid secrets and full clinical payloads. Append-only storage alone is not proof of tamper resistance.

## 6. Long-term capability architecture

### Python AI subsystem
Python remains the preferred ecosystem for dedicated AI/ML workloads. Candidate capabilities include clinical summarisation/drafting, document extraction, coding suggestions, patient communication assistance, RAG over authorised records, model evaluation and monitoring. Expose versioned service contracts to the Java core; do not scatter model calls through domain modules. Core care workflows must function when AI is unavailable. Validate output, preserve source/model provenance and require human approval before clinical write-back. Retrieval-time authorisation is mandatory.

### FHIR interoperability
FHIR R4 is a strategic interoperability target, not a replacement for the internal relational model. Keep internal domain models separate from FHIR resources and external API/event contracts. Introduce mapping and validation boundaries early enough to avoid proprietary coupling. Select UK-relevant profiles, implementation guides, terminology and exchange workflows when real partner/use cases are identified. FHIR conformance does not establish clinical correctness.

### Rust edge, synchronisation and telemetry
Rust remains a future option for resource-constrained edge agents, sync engines or high-throughput telemetry ingestion where performance, reliability or deployment constraints justify it. It is not required for the initial core. Any Rust component must have explicit contracts, idempotency, versioning, observability and a failure mode that does not make core care unavailable.

### Event-driven architecture
Start with explicit domain events and a transactional outbox where durable asynchronous hand-off is required. Consumers must be idempotent and tolerate at-least-once delivery. Kafka/Redpanda or another broker is a later transport choice based on throughput, integration and operational need; the outbox does not require a broker.

### Offline and mobile
The long-term product aims for resilient patient and clinician access across variable connectivity. Advanced offline clinical workflows require domain-specific conflict resolution, versioning, device identity/revocation, encrypted storage, audit and safe reconciliation. Do not use indiscriminate last-write-wins for clinical records. Browser IndexedDB is not automatically encrypted; avoid offline clinical-note caching initially. Native secure storage should use OS-backed keystores. Biometrics do not replace server authentication.

### Cloud and platform operations
Target cloud deployment with managed PostgreSQL/object storage, secrets/KMS, network controls, WAF/rate limiting, observability, backup/restore and deployment automation. Containers are useful early; Kubernetes, Terraform, multi-AZ and multi-region designs are introduced when team, scale and availability requirements justify their operational cost. Replication is not backup.

### External healthcare ecosystem
Build and own core healthcare business logic and records. Integrate specialist video, payment execution, notifications, object storage, laboratories, pharmacy networks and external healthcare systems through adapters. Do not assume Zoom, Stripe or Paystack is selected. Assess UK suitability, contracts, data location, subprocessors, security, cost, availability and exit options before vendor selection. Nigeria may require different providers and a separate assessment.

## 7. Consultations and communication

Model consultation participants explicitly: role, responsibility, permission/consent basis, invitation/join/leave history and audit. A lead clinician remains accountable unless a defined handover changes responsibility. Students/observers do not gain record access merely through presence.

Release 1 excludes generic internal chat. Consultation-linked documentation and basic workflow notifications may be included where necessary. Later secure patient-clinician messaging and clinician/care-team communication require defined safeguarding, retention, escalation, audit and access rules. A continuous CareTeam model is deferred, but current relationships must not prevent it.

## 8. Resilience and security

**Now:** bounded timeouts, safe retries with backoff/jitter, idempotency, outbox where needed, health/readiness, structured redacted logs, encrypted automated backups and one successful restore test.

**Before pilot:** PITR, actionable alerts, justified adapter circuit breakers, incident/DR runbooks, tested recovery, dependency/secret scanning and manual clinical continuity procedures.

**Before wider deployment:** assess multi-AZ HA, isolated recovery copies, DR drills, network segmentation, monitoring, capacity and staffing using clinical/operational risk. Bulkheads are not a blanket early requirement for a small monolith.

Graceful degradation: email failure must not block clinical records; AI failure must not block core care; payment failure must not corrupt invoices or records; video failure must not corrupt consultation state. RPO/RTO are unvalidated until risk-assessed and tested.

## 9. UK-first governance

Use synthetic data in development/UAT. Complete a DPIA before real patient data. Define retention and secure disposal, SAR export process, and a living clinical hazard log. Assess UK GDPR, Data Protection Act 2018, applicable NHS requirements, DTAC and DCB0129/DCB0160 according to intended purpose and deployment. These are assessment obligations, not claims of compliance.

Nigeria is a later market requiring separate data-protection, healthcare, hosting, payment and operational assessment. Do not assume UK controls alone satisfy another jurisdiction. HIPAA is outside initial scope unless a US market is later pursued.

## 10. Deferred does not mean abandoned

Python AI, FHIR, Rust, streaming, offline, native mobile, cloud-native operations and multi-market expansion remain target capabilities. Their implementation requires a concrete use case, acceptance criteria, operational owner, security/privacy/clinical safety assessment and (for material architecture changes) an ADR. Do not introduce them merely to demonstrate technology.

## 11. Evidence and status

Distinguish proposed, accepted, implemented, tested, verified and production-ready. A green local build is not clinical validation, regulatory compliance or production readiness. Each delivered capability needs acceptance criteria and evidence appropriate to its risk.
