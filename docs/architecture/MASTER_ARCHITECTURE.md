# Master Architecture — Telemedicine Platform V2

**Status:** Agreed architectural baseline, subject to Phase 0 discovery  
**Version:** 2.2 working baseline  
**Last reviewed:** 9 December 2026

## 1. Product vision

Build a mobile-first, API-first, AI-enabled and offline-resilient telemedicine platform that can support patients, clinicians and healthcare operations across different deployment environments.

The product is intended to grow beyond the original MSc dissertation prototype. The redevelopment is also a deliberate engineering-learning programme: modern technologies such as Rust, event streaming, cloud-native infrastructure and AI are included to develop practical expertise. Their inclusion must not compromise delivery of complete healthcare workflows.

### Product principles

1. **Healthcare workflows first.** Technology choices exist to support safe, dependable care.
2. **Core-first, extensible architecture.** Deliver a coherent core before adding advanced infrastructure.
3. **Audit before rewrite.** Understand the legacy system and data before changing it.
4. **Independent core.** The core application must work without optional polyglot services or infrastructure.
5. **Explicit ownership.** Each domain owns its data and business rules.
6. **Contracts over hidden coupling.** APIs and events must be documented and versioned.
7. **Human accountability.** AI assists authorised professionals; it does not silently make clinical decisions.
8. **Resilience with honest limits.** Offline and distributed behaviour must have explicit conflict and recovery policies.
9. **Evidence-based claims.** Performance, compliance, security and availability claims require tests and formal assessment.
10. **Progressive complexity.** Introduce advanced technologies when a defined use case and acceptance criteria justify them.

## 2. Target system at a glance

The current baseline is a **TypeScript modular monolith** for core transactional healthcare workflows, supported over time by independently deployable services for specialised workloads.

```text
Patient PWA / Clinician Console / Admin Portal / Future Mobile App
                              |
                       API / Contracts
                              |
                 TypeScript Modular Monolith
                              |
       +----------------------+----------------------+
       | Identity | Patients | Scheduling | Clinical |
       | Consultations | Pharmacy | Communication     |
       | Operations | Billing                         |
       +----------------------+----------------------+
                              |
                     PostgreSQL (system of
                    record for core transactions)
                              |
               Transactional Outbox / Workers
                              |
             Event Relay / Redpanda or Kafka (later)
                              |
        +---------------------+----------------------+
        | Python AI services | Rust edge/sync services|
        | FHIR adapters      | Telemetry ingestion    |
        +---------------------+----------------------+
```

This is a conceptual target, not a verified implementation diagram. Exact deployment boundaries and technology versions are to be confirmed after the legacy audit.

## 3. Client ecosystem

### Initial web application

Begin with one web application and role-based route areas rather than prematurely splitting into multiple deployables:

- **Patient experience:** mobile-first PWA for appointments, consultations, prescriptions, lab results, notifications and follow-up instructions.
- **Clinician experience:** desktop-first console, responsive for tablets, with appointment queues, consultation workspace, patient history and clinical documentation.
- **Administration experience:** clinic/practitioner management, access management, operational reporting and billing administration.

### Future native application

A React Native/Expo patient application may be introduced later. It should reuse API contracts and suitable shared packages rather than create a separate backend or duplicate business logic.

### Offline boundaries

Offline capabilities must be scoped by user role and risk. Do not assume all patient or clinician data can safely be cached. The initial PWA should avoid caching clinical notes for offline use. IndexedDB is not automatically encrypted, and HTTPS does not make local browser storage secure.

Native applications require secure storage backed by platform keystores. Biometrics may improve local access convenience but do not replace server-side authentication or authorisation.

## 4. Core application architecture

### Modular monolith

The core application is expected to use TypeScript and Node.js. The exact backend framework should be selected after inspecting the existing Express services and comparing maintainability, ecosystem fit and migration cost. Do not assume the frontend framework must also host the backend API.

Each domain module should have clear ownership and expose application interfaces. A suggested internal structure is:

```text
module/
  domain/
  application/
  infrastructure/
  presentation/
  tests/
```

Use domain-driven design concepts where they clarify boundaries; do not add ceremony without practical benefit.

### Domain modules

1. **Identity:** users, roles, permissions, authentication, sessions and MFA.
2. **Patients:** patient profiles, demographics and consent records.
3. **Scheduling:** availability, appointment booking, slot holds and rescheduling.
4. **Consultations:** consultation sessions and encounter lifecycle.
5. **Clinical:** clinical notes, observations, conditions, allergies and clinical history.
6. **Pharmacy:** prescriptions and medication items.
7. **Communication:** notifications, messages and delivery attempts.
8. **Operations:** clinics, practitioners, tenant settings and operational configuration.
9. **Billing:** service catalogue, pricing, invoices, payments, payment attempts and refunds.

Each module owns its tables and writes. Other modules should use defined interfaces or events rather than writing directly into another module's tables. Cross-module database transactions should be exceptional and justified by a strict atomicity requirement.

### Transaction example

A clinician closing an encounter may require the signed clinical note, encounter state transition, audit record and outbox event to commit atomically in one PostgreSQL transaction. Sending an email, triggering an AI workflow, updating analytics or contacting a payment provider must happen outside that database transaction.

## 5. Data architecture

### Authoritative store

PostgreSQL is the intended authoritative ACID store for core transactional data. Consolidation from the legacy MongoDB, PostgreSQL and SQLite stores is a target, not an assumption that can be performed without a migration audit.

Potential table groups include:

- Identity: `users`, `roles`, `permissions`, `sessions`, `mfa_factors`
- Patients: `patients`, `patient_profiles`, `consent_records`
- Scheduling: `appointments`, `availability`, `booking_holds`
- Consultations: `consultation_sessions`, `encounters`
- Clinical: `clinical_notes`, `observations`, `conditions`, `allergies`
- Pharmacy: `prescriptions`, `medication_items`
- Communication: `notifications`, `messages`, `delivery_attempts`
- Operations: `clinics`, `practitioners`, `tenant_settings`
- Billing: `service_catalogue`, `pricing_plans`, `invoices`, `invoice_items`, `payments`, `payment_attempts`, `refunds`
- Platform: `audit_logs`, `outbox_events`, `idempotency_records`

This is an entity inventory, not a final schema. Exact relationships, constraints, retention rules and migration mappings must be designed after Phase 0.

### Three distinct models

Keep separate:

1. Internal relational domain model.
2. FHIR interoperability resources and profiles.
3. API/event message contracts.

FHIR resources should not be treated as arbitrary JSON blobs. Use explicit mapping and validation against the required FHIR R4 profiles and implementation guides.

PostGIS and TimescaleDB are optional extensions. Adopt them only when real geospatial or time-series requirements justify their operational cost.

### Migration safeguards

Before migration, map source identifiers, relationships, duplicates, orphan records, historical audit data and notification state. Define reconciliation checks, a rollback strategy and a cutover plan. Never discard source data merely because a target schema has been created.

## 6. API and contracts

Adopt an API-first approach:

- OpenAPI for HTTP API documentation and generated clients where appropriate.
- Zod or equivalent runtime validation at application boundaries.
- Shared contract packages where they reduce duplication.
- Explicit event schemas and versioning.
- Consistent error formats, pagination, filtering and idempotency conventions.
- Authentication and authorisation enforced server-side on every protected operation.

Avoid manually maintaining multiple divergent copies of the same contract. Decide which representation is authoritative and generate or validate the others from it.

## 7. Messaging and asynchronous processing

Introduce a transactional outbox before introducing a distributed broker.

1. Business transaction and outbox event are committed together.
2. A worker polls and publishes pending events.
3. Consumers process events idempotently.
4. Retries, backoff, dead-letter handling and reconciliation are observable.

Redpanda or Kafka is retained as a later event-streaming capability and learning objective. It must not be required for the core app to start or pass its core tests.

Assume at-least-once delivery. Duplicate delivery is normal. Use event IDs, idempotent handlers and versioned schemas. Do not claim exactly-once business processing.

Redis is optional for justified caching, rate limiting or ephemeral coordination. PostgreSQL remains authoritative.

## 8. Polyglot services

### TypeScript

Owns the core application, API, web clients, domain workflows and primary integration contracts.

### Python

A separate Python/FastAPI subsystem may provide:

- AI gateway and provider abstraction.
- Clinical text structuring and summarisation assistance.
- Authorised retrieval-augmented generation (RAG).
- ICD-10 coding suggestions.
- AI evaluation and monitoring pipelines.

AI calls must not be scattered through core domain modules. The core app must remain usable if AI services are unavailable.

### Rust

Rust (for example Tokio, Axum and SQLx) is a deliberate learning and product workstream for:

- Clinic edge gateway and synchronisation daemon.
- Offline mutation processing and conflict detection.
- Telemetry ingestion where benchmarks justify it.

Rust services must be independently buildable and testable. Do not rewrite core business logic in Rust merely to use the language.

### Service contracts

All polyglot services communicate through documented APIs or versioned events. Their absence or failure must not prevent core application development and testing.

## 9. Offline-first and edge architecture

A rural clinic edge gateway is a potential deployment model, including environments with intermittent connectivity. Local persistence may use SQLite or PostgreSQL, depending on the validated workload and operational model.

Every offline mutation should carry sufficient metadata for safe processing, such as:

- Unique mutation/event ID.
- Device and actor identifiers.
- Entity ID and expected version.
- Client timestamp and server receipt timestamp.
- Idempotency key.
- Schema/version identifier.
- Sync status.

Hybrid Logical Clocks can help reason about causal ordering; they do not determine clinical truth.

Conflict policies must be domain-specific:

- Clinical notes: preserve versions and require authorised reconciliation; do not silently overwrite.
- Prescriptions and allergies: preserve conflicting changes and require clinical review.
- Appointments: use version checks and explicit booking rules.
- Low-risk preferences: limited merge strategies may be appropriate after analysis.

Expose clear states such as `saved_locally`, `awaiting_sync`, `synchronised`, `conflict_requires_review` and `sync_failed`.

Test disconnection, high latency, packet loss, clock skew, duplicate and delayed messages, worker crashes, partial sync, application restarts and device revocation.

## 10. AI safety and governance

AI capabilities are assistive. Before AI-generated content is committed to a clinical record:

- An authorised clinician must review and approve it.
- Preserve source text and distinguish clinician-authored from AI-generated content.
- Validate structured output against strict schemas.
- Record model/provider and relevant version metadata.
- Evaluate against representative synthetic and clinician-reviewed test sets.
- Provide fallback behaviour when models or providers are unavailable.
- Log minimally and avoid unnecessary exposure of patient data.

RAG must enforce patient/tenant authorisation at retrieval time. FHIR conformance does not establish clinical correctness. ICD-10 output is a suggestion, not an autonomous diagnosis.

Assess the regulatory classification of each AI function based on its intended purpose and actual behaviour. Provider contracts, lawful processing, privacy and clinical governance cannot be replaced by a generic redaction step.

## 11. Billing and payments

Billing is a first-class domain, but the commercial model remains configurable and undecided. Possible models include pay-per-consultation, subscriptions, insurance-funded, employer-funded and hybrid arrangements.

Keep separate concepts for:

- **Billing:** what is owed and why.
- **Payment processing:** gateway transactions and settlement status.
- **Accounting/revenue:** financial ledger and reporting.

Initial foundations may include service catalogue, pricing configuration, invoices, invoice items, payments, payment attempts, refunds and financial audit history. Defer a full double-entry ledger, practitioner payout splits and advanced insurance claims until requirements justify them.

Use a `PaymentProvider` abstraction for gateways such as Stripe, Paystack or Flutterwave only after verifying country, entity, currency and product eligibility. Hosted checkout or tokenisation should be used; never store raw card numbers or CVV.

Payment flow should support provisional slot holds, server-side webhook verification, idempotent confirmation and provider reconciliation. A timeout does not prove payment failure: verify gateway status before retrying or releasing a slot. Clinical note persistence must never depend on payment-provider availability.

## 12. Security, privacy and clinical safety

Security controls to design and validate include:

- MFA for clinicians and administrators.
- Short-lived access tokens and rotating refresh tokens.
- Session expiry, device registration and revocation.
- Server-side RBAC and least privilege.
- TLS in transit and managed encryption at rest.
- Secrets management and key management.
- Threat modelling, dependency scanning, SAST/DAST and supply-chain controls.
- Data minimisation, retention and deletion policies.
- Restricted audit access and tamper-evident audit controls.
- Backup, restore and disaster-recovery procedures.

An append-only audit table is not automatically immutable. Consider restricted credentials, cryptographic integrity, external tamper-resistant storage, monitoring and retention controls.

Assess applicable obligations separately, including UK GDPR, the UK Data Protection Act, Nigeria's NDPA and, where relevant, HIPAA. Do not assume one regime substitutes for another or that a particular hosting location alone establishes compliance.

For UK deployment, assess NHS DTAC and clinical safety obligations, including DCB0129 for manufacturers and DCB0160 for deploying organisations where applicable. These require governance, hazard management and evidence; they are not achieved simply by adding security features.

Do not claim formal compliance or certification without a scoped assessment and evidence.

## 13. Deployment and operations

### Local development

Docker Compose should provide a reproducible development environment. Minimum baseline: application dependencies and PostgreSQL. Optional profiles may add Redis, MinIO, Redpanda, mail testing and observability.

### Pilot deployment

A cloud pilot may use managed PostgreSQL, containerised app and workers, object storage, WAF, centralised logs and monitoring.

### Later production architecture

Kubernetes (for example EKS/GKE), Terraform, multi-availability-zone databases, regional cells, managed secrets/KMS, backups and regional observability may be introduced when operational needs justify them. K3s may be evaluated for clinic edge deployments.

Do not build a large Kubernetes estate before the core application and deployment requirements are understood. Do not claim an SLA, RPO or RTO until designed, tested and operationally supported.

## 14. Testing and acceptance

Critical test areas include:

- Clinical note persistence and encounter closure.
- Calendar hydration and appointment consistency.
- Concurrent booking and duplicate prevention.
- Authorisation boundaries and patient data isolation.
- Prescription and allergy conflict handling.
- Offline idempotency and conflict resolution.
- AI factual error handling and approval workflow.
- Notification failure and video reconnection.
- Payment webhook duplication, timeout and reconciliation.
- Backup restoration and deployment reproducibility.

Use unit, integration, contract, end-to-end, concurrency, property-based and failure-injection tests where appropriate. Coverage targets are useful but are not proof of reliability.

## 15. Explicit non-goals for the initial skeleton

Do not build these during the repository skeleton phase:

- Full UI redesign.
- Full authentication implementation.
- Appointment or clinical workflows.
- AI features.
- Rust synchronisation.
- Kafka/Redpanda consumers.
- FHIR implementation.
- Production Kubernetes estate.
- Full accounting ledger.

The skeleton establishes structure, standards, local startup, health checks, database connectivity, CI and documentation. Functional work follows after the foundation is reviewed.
