# Master Architecture — Telemedicine Platform V2

**Status:** Implementation baseline for Phase 1  
**Date:** 14 December 2026  
**Initial market:** United Kingdom  
**Later market:** Nigeria, subject to separate market-specific assessment  
**Near-term milestone:** January 2027 — working skeleton and one tested end-to-end workflow, not production readiness.

## 1. Product intent and delivery constraints

V2 evolves the MSc telemedicine prototype into a platform with a credible path to future commercial use. Development is largely solo and part-time. The developer is learning Java/Spring Boot through implementation and expects AI-assisted tools to explain meaningful code, tests, trade-offs and failure modes rather than produce opaque changes.

The January 2027 milestone is a substantial foundation and first end-to-end workflow. It is not a production launch, clinical validation, or a claim of regulatory compliance. Budget and deployment scale are not yet fixed; use low-cost local development and require evidence before introducing paid infrastructure.

### Product principles

1. Healthcare workflows first; architecture serves patient care and operations.
2. Preserve and audit legacy behaviour before migration; do not rewrite destructively.
3. Core workflows must run without optional AI, broker, Rust or video/payment providers.
4. Explicit module ownership and enforceable boundaries.
5. Patient identity, tenancy, consent and audit are foundational.
6. Fail safely and preserve clinical provenance; no silent overwrite or automatic uncertain patient merge.
7. AI is assistive, with human review before clinical write-back.
8. Distinguish proposed, implemented, tested, verified and production-ready.
9. Avoid compliance, security, availability or scale claims without evidence.

## 2. Target architecture

The initial V2 core is a **Java + Spring Boot modular monolith** using **PostgreSQL** as the authoritative transactional store. The frontend is a React-based, role-aware web application. This is the accepted implementation direction; do not revert to a TypeScript backend absent a concrete, material incompatibility.

```text
Patient PWA / Clinician Console / Admin Portal
                    |
             React Web Client
                    |
          Versioned HTTP API / OpenAPI
                    |
       Java + Spring Boot Modular Monolith
                    |
   +----------------+--------------------------+
   | Identity | Patients/MPI | Scheduling       |
   | Consultations | Clinical | Pharmacy        |
   | Communication | Operations | Billing      |
   +----------------+--------------------------+
                    |
        PostgreSQL — authoritative store
                    |
     Audit + transactional outbox as needed
                    |
       External provider adapters (later)
   Video / Payments / Email-SMS / Object Storage
                    |
     Optional AI subsystem (later, isolated)
```

The diagram is a target, not proof of implementation or production deployment.

## 3. Backend and module structure

Use Java and Spring Boot. Select and pin supported versions during the initial setup; record them in the project. Use Spring Security, Bean Validation, JUnit 5, Testcontainers, OpenAPI and one migration tool (Flyway or Liquibase). Use Spring Data JPA/Hibernate where it improves maintainability; use explicit SQL where appropriate.

Initial domain/module boundaries:
1. Identity and access
2. Patients and patient identity (MPI)
3. Scheduling
4. Consultations
5. Clinical records
6. Pharmacy
7. Communication and notifications
8. Operations/organisations
9. Billing records

Implement only the modules needed by the first vertical slice. Empty modules are not delivery. Each module owns its domain model, application services and persistence writes. Other modules use documented public application interfaces or explicit event contracts; no direct cross-module writes to another module's tables. Avoid cycles. Enforce boundaries using Spring Modulith verification and ArchUnit in CI.

Prefer PostgreSQL schemas per module where practical, with documented table ownership. Evaluate separate DB roles/grants. If a single application role is used initially, document it as a temporary limitation and test application-level ownership. Schemas alone are not a security boundary.

Use explicit transaction boundaries. A single PostgreSQL transaction may atomically commit a clinical note, encounter transition, audit event and outbox record when they share the same database transaction. External calls, email, AI and payment processing must not execute inside that transaction.

## 4. Frontend and client strategy

Start with one React web application with role-aware route areas:
- Patient experience: mobile-first and PWA-capable.
- Clinician experience: desktop-first, usable on tablets.
- Administration experience: organisation, practitioner and operational administration.

Use an API-first contract. OpenAPI describes HTTP APIs; validate untrusted input at boundaries. A future React Native/Expo application may use the same backend and contracts, but it is not a Phase 1 dependency.

Do not assume browser storage is encrypted. Avoid offline clinical-note caching in the initial client. Offline capability is risk-scoped; native secure storage must use OS-backed keystores. Biometrics do not replace server authentication and authorisation.

## 5. Core data foundations

### PostgreSQL
PostgreSQL is authoritative for core transactions. The legacy MongoDB/PostgreSQL/SQLite data must be inventoried and reconciled before any migration. Build identifier mapping, duplicate/orphan detection, reconciliation and rollback plans. Preserve source data and provenance.

### Tenant ownership
Every tenant-owned row must have explicit ownership, normally `tenant_id`. Document legitimate global-data exceptions. Derive tenant context from authenticated server-side identity/membership. Enforce tenant-scoped repository/query access and tests. Deny cross-tenant access by default. Physical isolation (shared schema, schema per tenant, or database per tenant) is deferred; evaluate PostgreSQL RLS as defence in depth.

### Master Patient Index
Separate internal patient IDs from external identifiers. Store identifier type, assigning authority/organisation, validity and provenance. Support duplicate warnings, controlled patient linking and merge/unmerge history. Never auto-merge uncertain matches. Do not assume NHS number is always available, valid or sufficient.

### Consent
Model subject, purpose/scope, status, capture time/effective period, capture method/evidence/provenance, responsible actor and withdrawal history as relevant. Consent is distinct from authentication and role permission. Check it at point of use. Consultation presence does not grant access to the clinical record. Recording/transcription is off by default and requires separate governance and appropriate consent.

### Audit
Audit is shared infrastructure, not optional per-module logging. Capture appropriate sensitive-record access, clinical changes/corrections, identity link/merge, consent changes, participant changes and security-significant events. Include actor, action, timestamp, tenant, resource reference, outcome and context/purpose where appropriate. Do not log secrets or full clinical payloads. Append-only storage alone is not tamper-proof; restrict privileges, monitor access and define retention/protection.

### FHIR
Keep internal relational models, FHIR resources and API/event contracts distinct. FHIR R4 mapping/validation is a strategic interoperability layer, not a replacement for the internal model. Select UK-relevant profiles and implementation guides when real integration use cases are identified. FHIR conformance does not prove clinical correctness.

## 6. Consultations and clinical workflow

Support multiple consultation participants with explicit role, responsibility, permission basis, consent basis/evidence, status and invitation/join/leave history. Lead clinician accountability and supervision must be clear. Authorisation is server-side. A student/observer does not gain record access solely by presence.

First workflow should be narrow and complete. Candidate: authorised user, synthetic patient registration/lookup, appointment scheduling and a consultation lifecycle with validated clinical documentation and audit. The final scope follows repository audit. Known legacy issues TCID2 (notes not reliably persisted on close) and TCID3/TCID4 (calendar hydration) become V2 regression/acceptance scenarios, not necessarily a mandate to preserve old code.

No generic internal chat in Release 1. Consultation-linked notes and basic workflow notifications only where needed. Secure asynchronous patient-clinician messaging may be considered later after requirements for access, retention, safeguarding, audit and escalation are established. Clinician chat/care-team conversations are deferred.

## 7. External integration strategy

The platform owns workflow logic and authoritative local records. Specialist capabilities are integrated behind provider adapters:
- Video transport/session provider.
- Payment execution provider.
- Email/SMS/push delivery.
- Object/document storage.
- Optional AI model provider.

Do not assume Zoom is selected. Do not assume Stripe or Paystack is eligible or optimal for UK-first deployment. Assess contracts, data processing/location, subprocessors, security, intended healthcare use, fees, service availability, retention and exit options before selection.

Billing is a thin local domain for invoices, payment references/status, refunds and reconciliation. Provider execution is external. Notification delivery acceptance is not proof of patient receipt/read; no sensitive details in ordinary email/SMS/push. Urgent care communication must not rely on email alone.

AI is a later optional subsystem, isolated from core domain code. Preserve source/provenance and model version; validate output; require human review/approval before clinical write-back. AI unavailability must not block core care workflows.

## 8. Asynchronous work and resilience

Use a transactional outbox where reliable asynchronous publication is required. Consumers must be idempotent; assume at-least-once delivery. A broker such as Kafka/Redpanda is deferred until measured scale/integration need.

### Now
Bounded timeouts; safe retries with exponential backoff/jitter; idempotency for retried operations; outbox where needed; health/readiness; structured logs/correlation IDs with redaction; encrypted automated database backups; documented retention; one successful restore test.

### Before pilot
PITR where supported; actionable monitoring/alerts; justified circuit breakers for external adapters; incident/DR runbooks; tested recovery; dependency/secret scanning; manual clinical/operational continuity procedures.

### Before wider real deployment
Assess multi-AZ application/database deployment, isolated recovery copies, DR drills, network segmentation, security monitoring, capacity and staffing using clinical/operational risk assessment. Bulkheads are not a blanket early requirement for a small monolith; start with timeouts and bounded concurrency.

Replication is not backup. RPO/RTO remain provisional until derived from business impact and clinical safety assessment. Do not claim resilience/availability beyond tested evidence.

Graceful degradation: email failure does not block clinical record access; AI failure does not block core workflows; payment provider failure does not corrupt invoices/records; video failure does not corrupt consultation state; one provider outage must not cascade into unrelated modules.

## 9. Security, privacy and UK-first governance

Use least privilege, deny-by-default, MFA for clinicians/admins before real deployment, secure session/token design, secret management, encryption in transit/at rest, rate limiting, dependency/container scanning, audit monitoring and incident response.

Use synthetic data in development/UAT. Complete a DPIA before real patient data. Define retention and secure disposal (including backups and derived data), subject access request export process, and a living clinical hazard log from design stage. Assess UK GDPR, Data Protection Act 2018, relevant NHS requirements, DTAC and DCB0129/DCB0160 applicability according to intended purpose and deployment. These are assessment obligations, not checkboxes satisfied by architecture.

Nigeria expansion requires a separate assessment of data protection, healthcare, hosting, payments and operations. Do not assume UK controls alone satisfy another jurisdiction. HIPAA is not an initial market requirement unless the product later enters a US scope.

## 10. Deferred technology and non-goals for Phase 1

Not Phase 1 dependencies:
- Microservice extraction.
- Rust edge/synchronisation services.
- Python/FastAPI AI services.
- Kafka/Redpanda.
- Kubernetes/Terraform production estate.
- Advanced offline clinical data synchronisation.
- Full FHIR implementation.
- Generic internal chat.
- Video conferencing built in-house.
- Advanced accounting ledger or selected payment gateway.

Introduce each only with a concrete use case, acceptance criteria, operational owner and ADR update.

## 11. Evidence and definition of done

Do not confuse documented intention with implementation. A change is complete only when acceptance criteria, tests, relevant build/check output, security/tenant review and documentation are addressed. Required early evidence:
- clean-checkout CI build/test;
- module boundary violation fails CI;
- tenant isolation test;
- clinical write-path audit test;
- one successful backup restore test;
- first end-to-end workflow test using synthetic data.

No claim of production readiness, regulatory compliance, clinical safety assurance, uptime, RPO/RTO or scalability without evidence and appropriate formal review.
