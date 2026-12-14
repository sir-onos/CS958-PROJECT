# Implementation Roadmap — Telemedicine Platform V2

**Status:** Active phased delivery plan  
**Initial market:** UK; Nigeria later with separate assessment  
**Principle:** Preserve the full target vision while building a small, dependable core first.

## Workstream model

- **A — Core healthcare product:** identity/MPI, tenancy, consent, audit, scheduling, consultations, clinical records, pharmacy, billing and operations.
- **B — Platform foundation:** Java/Spring Boot, PostgreSQL, module enforcement, API contracts, security, CI, migrations, backups, observability and deployment.
- **C — Strategic capabilities:** Python AI, FHIR, Rust edge/offline, streaming, mobile, provider integrations, cloud scale and later markets.

Workstreams A and B establish the platform. Workstream C remains in the target architecture and is introduced incrementally when prerequisites and use cases are ready.

## Phase 0 — Repository and legacy discovery
Static source audit has been recorded in `LEGACY_SYSTEM_AUDIT.md`; runtime and data verification remain outstanding. Preserve legacy code. Verify local clone, branch, environment, tests and data ownership before migration. TCID2, TCID3 and TCID4 are source-level findings, not reproduced runtime tests.

**Exit:** local repository baseline and risks recorded; no destructive changes.

## Phase 1 — Documentation alignment and Spring skeleton (next)
- Make the ADR register, Master Architecture, Codex instructions, engineering standards and roadmap consistent.
- Keep the existing repository layout; do not create a second V2 tree.
- Pin supported Java/Spring versions and select Flyway or Liquibase.
- Add minimal Spring Boot API under `apps/api`.
- Add local PostgreSQL Compose, first migration, health/readiness and OpenAPI.
- Add JUnit 5, Testcontainers, Spring Modulith verification and ArchUnit.
- Add CI from a clean checkout.
- Prove a forbidden module dependency fails CI.
- Add automated encrypted backup and record one successful restore test.

**Exit:** clean checkout builds; app and database start locally; migration applies; DB integration test passes; module boundary violation fails CI; restore test has evidence.

## Phase 2 — Security and tenancy foundation
Tenant/membership model, server-derived tenant context, tenant-scoped access, deny-by-default authorisation, MFA plan for clinician/admin accounts. Test cross-tenant isolation.

**Exit:** tenant A cannot access tenant B data in automated tests.

## Phase 3 — MPI, consent and shared audit
Minimal patient identity model with internal ID, external identifiers, assigning authority and provenance; duplicate warnings and controlled link history. Consent model and point-of-use enforcement. Shared audit for relevant access and clinical writes. Maintain clinical hazard log.

**Exit:** patient identity operations are tenant-scoped, consent-aware, auditable and tested.

## Phase 4 — First end-to-end clinical workflow
Select one narrow workflow after reviewing UI and API requirements. Candidate: authorised staff member searches/registers a synthetic patient, books an appointment, retrieves consistent schedule state and completes an authorised consultation documentation action with audit. Include validation, permission, failure and idempotency tests. Address TCID2/TCID3/TCID4 as regression scenarios where in scope.

**Exit:** one complete UI-to-database workflow passes locally and in CI.

## Phase 5 — Core product expansion
Practitioner/organisation operations, scheduling refinements, consultation participants, clinical records, prescription foundations, pharmacy workflows and basic notifications. No generic chat. Keep payment and video behind adapters; vendor selection follows UK-first diligence.

## Phase 6 — Interoperability and external integrations
Implement FHIR R4 mapping/validation for selected UK use cases and partner profiles. Integrate selected video, payment, notification, storage, laboratory or pharmacy providers only when workflows require them. Maintain adapter contract tests and fallback behaviour.

## Phase 7 — Python AI subsystem
Introduce a separate Python service boundary for AI gateway, evaluation, summarisation/drafting, document extraction and authorised RAG as validated use cases emerge. Preserve source/model provenance, measure quality, require human review before clinical write-back, and maintain non-AI fallback.

## Phase 8 — Mobile and offline capability
Evaluate React Native/Expo against validated user needs. Introduce offline workflows incrementally with device identity/revocation, secure storage, versioning, idempotency, domain-specific conflict handling, audit and recovery. Never use generic last-write-wins for clinical records.

## Phase 9 — Rust edge and event streaming
Build Rust edge/sync or telemetry components only where resource/performance/deployment requirements justify them. Add Kafka/Redpanda only when throughput, replay, integration or operational requirements exceed the outbox-based approach. Test duplicate, delayed, out-of-order and partition scenarios.

## Phase 10 — Cloud, security, clinical safety and operations
Cloud pilot, managed database/object storage, secrets/KMS, network controls, WAF, observability, infrastructure as code, PITR, incident/DR runbooks and tested recovery. Kubernetes, multi-AZ and regional topology follow risk, team capacity and measured need. Complete DPIA, retention/disposal, SAR process, supplier assessment, threat model, clinical hazard/safety work and applicable UK regulatory assessments before real deployment.

## Phase 11 — Nigeria and further market expansion
Conduct separate legal, regulatory, healthcare interoperability, hosting, payment, operational and localisation assessment. Do not assume UK deployment decisions satisfy Nigeria. Reuse shared domain capabilities while allowing market-specific policy and provider configuration.

## Release discipline
Each phase has objective, dependencies, acceptance criteria, tests/evidence, security/privacy/clinical safety review, documentation and rollback/recovery thinking. Advanced capabilities are retained in the roadmap but must not block the core walking skeleton. No production-readiness or compliance claim from a green local build.
