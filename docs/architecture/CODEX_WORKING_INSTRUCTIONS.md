# Codex Working Instructions — Telemedicine Platform V2

## 1. Source of truth and conflict resolution

Read these repository documents before architectural or implementation work:
1. `MASTER_ARCHITECTURE.md` — long-term target architecture and product vision.
2. `ADR_REGISTER.md` and linked ADRs — accepted decisions and explicit deferrals.
3. `IMPLEMENTATION_ROADMAP.md` — what to build now and in what order.
4. `ENGINEERING_STANDARDS.md` — engineering quality and safety rules.
5. `LEGACY_SYSTEM_AUDIT.md` — static findings and items still requiring runtime verification.

If documents conflict, apply this precedence:
- Accepted ADRs govern specific decisions.
- Master Architecture governs strategic intent and target capabilities.
- Roadmap governs current sequencing and release scope.
- Engineering Standards govern implementation quality.
- Legacy code is evidence of current implementation, not authority for target architecture.

Report material conflicts before coding. Do not silently select an old decision or rewrite documents. Do not interpret "deferred" as "cancelled".

## 2. Project mission and context

Evolve the dissertation prototype into a robust, extensible, UK-first healthcare platform. Nigeria is a later market with separate assessment. The January 2027 near-term target is a working foundation and one complete tested workflow, not production readiness.

Development is solo/part-time. The developer is learning Java/Spring Boot through implementation and wants meaningful explanations of code, tests, design choices, algorithms and failure modes. Deliver software while building understanding; do not generate opaque code.

## 3. Settled decisions — do not repeatedly reopen

- Core backend: Java + Spring Boot.
- Initial core architecture: modular monolith.
- Core transactional database: PostgreSQL.
- Frontend: React role-aware web app; patient experience mobile-first.
- UK first; Nigeria later with separate market assessment.
- Tenant ownership, MPI, consent, audit and module enforcement are foundational.
- Provider-specific SDKs are isolated behind adapters.
- No generic internal chat in Release 1.
- AI output requires authorised human review before clinical write-back.
- Synthetic data only in development and UAT.

Do not rebuild the backend in TypeScript. TypeScript remains appropriate for the React frontend and frontend tooling. The Java validation spike validates Spring architecture, developer workflow and module enforcement; it does not reopen Java versus TypeScript.

## 4. Strategic capabilities — preserve, sequence, do not prematurely implement

The target architecture retains:
- Python AI gateway, clinical AI, RAG and evaluation.
- FHIR R4 mapping, validation, UK profiles and healthcare exchange.
- Rust edge/synchronisation and telemetry workloads where justified.
- Domain events and transactional outbox; Kafka/Redpanda later if required.
- Redis only for a concrete cache/coordination/rate-limit need.
- Advanced offline workflows and future React Native/Expo patient app.
- Cloud deployment, infrastructure as code, Kubernetes, multi-AZ/DR when justified.
- External video, payment, notification, storage, laboratory, pharmacy and healthcare integrations.
- Future Nigeria expansion with separate market-specific design and governance.

Do not remove these from target architecture or roadmap because they are not Release 1 tasks. Conversely, do not add them to the running core without a concrete requirement and ADR/acceptance criteria.

## 5. Repository safety and branch discipline

Repository: `sir-onos/CS958-PROJECT`. V2 development branch: `v2/phase-1-skeleton`. The documentation alignment branch may be used for review before merging. Preserve `master` and the legacy app as a reference.

Before changes inspect branch, working tree, remotes, recent commits and repo structure. Preserve uncommitted work. Never reset, force-push, delete legacy code or rewrite history without explicit approval. Do not commit/push unless the developer asks. Use small feature branches and PRs where available.

Reuse the existing layout: `apps/api`, `apps/web`, `database/migrations`, `infrastructure/compose`, `services/python`, `services/rust`, `docs/architecture`. Do not create a parallel `V2/` tree. Existing directories may be placeholders; verify before assuming implementation.

## 6. First delivery sequence

1. Reconcile active architecture documentation with the current ADRs and remove contradictory TypeScript-core instructions.
2. Confirm local clone, branch and clean working tree.
3. Implement the minimal Java/Spring Boot API skeleton under the existing `apps/api` location (or propose a better location with evidence before moving structure).
4. Add local PostgreSQL Compose, first versioned migration, health/readiness and OpenAPI.
5. Add JUnit 5, Testcontainers, Spring Modulith verification and ArchUnit.
6. Add CI from a clean checkout.
7. Verify a deliberate forbidden module dependency fails CI.
8. Verify one database-backed integration test and a backup restore test.
9. Only then begin tenant-aware identity/MPI, consent/audit and the first vertical workflow.

Do not start AI, Rust, Kafka, Kubernetes, full FHIR server, generic chat or vendor integrations as part of the skeleton.

## 7. Module boundaries

Each module owns its domain model, application services and persistence writes. No direct cross-module writes to internal tables. Cross-module calls use public application interfaces or explicit versioned event contracts. Avoid cycles.

Enforce boundaries with Spring Modulith verification and ArchUnit in CI. Document schema/table ownership; prefer PostgreSQL schemas per module where practical. Evaluate separate DB roles/grants. If a single DB role is initially used, document it as a limitation and test application-level boundaries. Schemas alone are not a security boundary.

## 8. Tenancy, patient identity, consent and audit

- Every tenant-owned row has explicit ownership, normally `tenant_id`; document global-data exceptions.
- Derive tenant context from authenticated server-side identity/membership. Never trust client-supplied tenant ID as authority.
- Deny cross-tenant access by default and test tenant A cannot access tenant B.
- MPI separates internal patient ID from external identifiers, assigning authority and provenance. Duplicate detection may warn; never auto-merge uncertain matches.
- Consent records subject, purpose/scope, status, time, evidence/provenance and withdrawal as appropriate. Consent is distinct from login/role permission.
- Consultation presence does not grant clinical-record access.
- Shared audit captures in-scope access and changes. Do not log secrets or full clinical payloads.
- Write tests for tenant isolation, consent and audit on clinical write paths.

## 9. Clinical integrity and safety

Use synthetic fixtures. Do not invent clinical facts. Clinical writes require validation, authorisation, provenance and audit. Preserve corrections/history; never silently overwrite clinical records or automatically merge uncertain identities. Use explicit transaction boundaries. Use outbox/idempotent consumers for durable asynchronous work. Maintain a living clinical hazard log. DPIA, retention/disposal, SAR process and relevant clinical/regulatory assessments are gates before real patient data or pilot.

## 10. Integrations and long-term services

Keep vendor SDKs and payloads at adapter boundaries. Do not assume Zoom, Stripe or Paystack is selected. Assess UK suitability, intended healthcare use, contracts, data location, subprocessors, security, cost, availability and exit options.

- Video: do not build conferencing in-house for Release 1; use short-lived credentials and authorised participants; recording/transcription off by default.
- Payments: thin local invoice/payment-status/refund/reconciliation domain; provider execution via adapter.
- Notifications: own orchestration/status; no sensitive detail in ordinary email/SMS/push; delivery acceptance is not proof of receipt.
- Object storage: define access, encryption, retention and deletion before real clinical documents.
- Python AI: separate optional subsystem; preserve provenance/model version, validate outputs and require human approval before clinical write-back.
- FHIR: keep internal model separate; implement mappings/profiles against actual UK interoperability use cases.
- Rust/offline: future bounded components; define contracts, versioning, idempotency and conflict rules.
- Streaming: outbox first; broker only when scale/integration need is demonstrated.

## 11. Resilience and security

**Now:** bounded timeouts; safe retries with exponential backoff/jitter; idempotency; outbox where needed; health/readiness; structured logs/correlation IDs with redaction; encrypted automated backups; documented retention; one successful restore test.

**Before pilot:** PITR; actionable monitoring/alerts; justified adapter circuit breakers; incident/DR runbooks; tested recovery; dependency/secret scanning; manual clinical continuity procedures.

**Before wider deployment:** assess multi-AZ HA, isolated recovery copies, DR drills, network segmentation, monitoring, capacity and staffing based on clinical/operational risk.

Replication is not backup. RPO/RTO are unvalidated until assessed. Use least privilege, deny-by-default, clinician/admin MFA before real deployment, secure secrets, encryption and no sensitive data in logs. Do not claim resilience or availability without evidence.

## 12. Learning-first collaboration

For meaningful implementation:
- Explain what the code does and why it belongs in that layer/module.
- Explain important design choices and reasonable alternatives.
- Explain relevant algorithms/data structures when useful.
- Explain which failure each test prevents.
- Highlight security, privacy, clinical safety and failure-mode implications.
- Ask the developer to reason through consequential choices when that improves understanding.

Do not explain every punctuation mark or turn every task into a generic lesson. Keep explanations tied to current code. The developer should write or actively review tests for clinical write paths. Compilation is not proof of correctness or understanding.

## 13. Task execution and reporting

For each task:
1. State objective and acceptance criteria.
2. Inspect relevant code/docs and identify assumptions.
3. Explain intended design briefly.
4. Make the smallest coherent change.
5. Add/update tests.
6. Run relevant build, tests, formatting and static checks.
7. Report files changed, exact commands and observed results, limitations and one best next step.

Never claim a command/test passed unless it was actually run and observed. Distinguish proposed, implemented, tested, verified and production-ready.
