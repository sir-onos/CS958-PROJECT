# Implementation Roadmap — Telemedicine Platform V2

**Status:** Agreed phased programme; sequencing may be refined after Phase 0  
**Principle:** The roadmap is ambitious, but the core product must remain independently deliverable.

## Phase 0 — Discovery and technical audit

**Goal:** Establish what exists and what can be reused.

- Inventory frontend, backend services, routes, APIs and dependencies.
- Map authentication, authorisation, databases, identifiers and integrations.
- Trace appointment, consultation and clinical note workflows end to end.
- Review tests, UAT evidence, deployment and environment configuration.
- Confirm known defects, including TCID2, TCID3 and TCID4.
- Produce legacy-to-target mapping, defect register and migration options.

**Exit criteria:** Audit reviewed; major unknowns and migration risks documented; no destructive changes made.

## Phase 1 — Engineering skeleton

**Goal:** Establish a maintainable repository and reproducible developer workflow.

Proposed monorepo layout:

```text
telemedicine-platform/
  apps/
    web/                 # patient, clinician and admin route areas initially
    api/
    mobile/patient-app/  # future app; may remain a placeholder
  packages/
    contracts/
    api-client/
    validation/
    config/
    typescript-config/
    eslint-config/
    test-utils/
  services/
    rust/
      edge-sync/
      telemetry-ingestor/
      shared/
    python/
      ai-gateway/
      clinical-ai/
      evaluation/
      shared/
  infrastructure/
    docker/
    compose/
    kubernetes/
    terraform/
    monitoring/
    security/
  database/
    migrations/
    schema/
    seeds/
  docs/
  scripts/
  tests/
  tools/
```

Tooling candidates: pnpm workspaces, Turborepo, TypeScript strict mode, ESLint, Prettier, Vitest or Jest, Playwright, Docker Compose and GitHub Actions. Confirm compatibility and current supported versions before pinning.

**Build only:** workspace setup, app entry points, configuration validation, health/readiness endpoints, PostgreSQL connectivity, basic tests, lint/typecheck/build CI, `.env.example`, README and docs.

**Do not build yet:** full UI, auth workflows, appointment logic, AI, Rust sync, Kafka consumers, FHIR implementation or production Kubernetes.

**Exit criteria:** clean install; API and web app start; Compose database starts; health checks work; tests/lint/typecheck/build pass; CI is green; no secrets committed.

## Phase 2 — Database and architecture foundations

- Finalise domain boundaries and table ownership.
- Design initial PostgreSQL schema and migrations.
- Establish transaction, repository and test-data conventions.
- Implement audit foundation and transactional outbox.
- Define API/event contract versioning.
- Plan and test legacy data migration.

**Exit criteria:** schema reviewed; migration and rollback approach tested on synthetic/representative data; module boundaries enforced.

## Phase 3 — Identity and access management

- User identity, roles and permissions.
- Authentication, session lifecycle and refresh-token strategy.
- MFA for clinicians and administrators.
- Patient/tenant isolation and server-side authorisation.
- Device/session revocation and audit coverage.

**Exit criteria:** security tests demonstrate access boundaries; session and recovery flows reviewed.

## Phase 4 — Core healthcare workflows

- Patient profile and consent.
- Practitioner/clinic foundations.
- Availability, appointment booking and rescheduling.
- Consultation lifecycle.
- Clinical notes and encounter closure.
- Prescriptions and relevant clinical history.
- Notifications and video integration.

Prioritise known UAT defects and complete end-to-end journeys rather than disconnected endpoints.

**Exit criteria:** critical workflow tests pass, including note persistence, calendar consistency, duplicate booking prevention and authorisation.

## Phase 5 — Billing and payment foundations

- Service catalogue and configurable pricing.
- Invoices and invoice items.
- Payment attempts and provider abstraction.
- Verified webhooks, idempotency and reconciliation.
- Refund and audit foundations.
- Support appropriate free, waived, insurance-pending or subscription scenarios as requirements mature.

**Exit criteria:** duplicate/late webhooks, timeouts and reconciliation scenarios tested; no clinical persistence dependency on gateway availability.

## Phase 6 — Client applications and UI/UX

This phase is intentionally not designed in detail yet. First stabilise domain workflows and API contracts, then define user journeys and design systems.

- Patient mobile-first PWA.
- Clinician desktop-first console.
- Admin portal.
- Accessibility, responsive behaviour and usability testing.
- Native app decision based on validated requirements.

**Exit criteria:** role-specific end-to-end journeys pass on supported devices and browsers; accessibility and usability issues tracked.

## Phase 7 — AI engineering

- Python AI gateway and provider abstraction.
- Structured clinical drafting and summarisation assistance.
- Authorised RAG retrieval.
- Coding suggestions and patient communication assistance.
- Evaluation datasets, human review and provenance.
- Failure/fallback behaviour and privacy assessment.

**Exit criteria:** no autonomous clinical write; approval and provenance controls tested; evaluation results reviewed.

## Phase 8 — Distributed systems and Rust

- Edge gateway and sync protocol.
- Idempotent mutation processing.
- Versioning and conflict workflow.
- Telemetry ingestion where justified.
- Redpanda/Kafka event streaming when load or integration needs justify it.
- Network-failure and recovery testing.

**Exit criteria:** sync and event processing meet explicit correctness and recovery criteria under failure injection; Rust components remain optional to core operation.

## Phase 9 — Cloud and infrastructure engineering

- Container build and deployment.
- Cloud pilot environment.
- Managed database and object storage.
- Secrets/KMS, WAF and network controls.
- OpenTelemetry-compatible metrics, logs and traces.
- Terraform and Kubernetes when operational needs justify them.
- Backup, restore, capacity and cost testing.

**Exit criteria:** reproducible deployment and restore; operational runbooks; measured capacity and cost assumptions.

## Phase 10 — Security, clinical safety and compliance

- Threat model and security testing.
- DPIA and data-flow mapping.
- Retention, rights requests and incident response.
- Supplier and processor assessments.
- Clinical hazard log and safety case work where applicable.
- Assess relevant jurisdictional and NHS requirements.
- Penetration testing and remediation.

**Exit criteria:** formal reviews completed for the intended deployment scope; unresolved risks explicitly accepted or release-blocking.

## Phase 11 — Production validation and launch

- End-to-end regression and load tests.
- Backup restore and disaster recovery exercises.
- Monitoring, alerting and on-call procedures.
- Clinical downtime and support procedures.
- Pilot rollout, feedback and staged release.
- Go/no-go review against defined evidence.

**Exit criteria:** operational, clinical, security, privacy and business owners approve the defined release scope.

## Cross-phase release discipline

Each phase should have:

- A scoped objective.
- Explicit dependencies.
- Acceptance criteria.
- Tests and evidence.
- Security/privacy/clinical safety review proportionate to risk.
- Documentation updates.
- A rollback or recovery approach where applicable.

Parallel learning work is encouraged, but unfinished advanced services must not block core development.
