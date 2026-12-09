# Engineering Standards — Telemedicine Platform V2

**Status:** Initial standards baseline; refine after Phase 0 and Phase 1.

## 1. General engineering rules

- Prefer simple, explicit designs over clever abstractions.
- Keep changes small, reviewable and independently testable.
- Do not add a dependency without a reason.
- Do not silently change public API or event contracts.
- Do not introduce a new service or database without an ADR.
- Keep core application startup independent of optional AI, Rust, Redis and broker services.
- Never commit secrets, real patient data, private keys or production dumps.
- Use synthetic data in development and UAT.

## 2. Repository and Git

- Protect `main`; use feature branches and pull requests.
- Use descriptive branch names, e.g. `feature/identity-foundation`, `fix/calendar-hydration`.
- Keep commits focused and explain intent.
- Require CI checks before merge.
- Do not force-push shared branches without agreement.
- Do not run destructive migrations or bulk data transformations without an explicit plan and backup.
- Review generated code and lockfile changes.

## 3. TypeScript and application structure

- Enable strict TypeScript settings.
- Validate untrusted input at system boundaries.
- Keep domain rules out of controllers and UI components.
- Keep persistence details behind module-owned interfaces.
- Avoid arbitrary cross-module table writes.
- Use explicit error types and consistent API error responses.
- Fail fast on invalid required configuration.
- Use dependency injection only where it improves testability or boundary control.

## 4. API and event contracts

- Document HTTP APIs with OpenAPI.
- Validate runtime inputs with Zod or an agreed equivalent.
- Version breaking changes.
- Standardise authentication, authorisation, pagination, filtering and error responses.
- Use idempotency keys for operations where retries could duplicate business effects.
- Give events unique IDs, schema versions and clear ownership.
- Assume events can be delivered more than once.
- Consumers must be idempotent and observable.
- Do not put secrets or unnecessary clinical data in events or logs.

## 5. Database and transactions

- PostgreSQL is the intended authoritative store for core transactions.
- Each module owns its schema/tables and writes.
- Use migrations checked into version control.
- Enforce integrity with database constraints where appropriate.
- Use transactions for genuinely atomic operations.
- Keep external network calls outside database transactions.
- Use the transactional outbox for durable event publication.
- Include rollback/recovery considerations for migrations.
- Avoid destructive schema changes without a staged migration plan.

## 6. Clinical data and audit

- Preserve provenance and authorship.
- Version clinical notes and preserve relevant history.
- Do not silently overwrite conflicting clinical data.
- Apply explicit authorisation at every read/write boundary.
- Minimise sensitive data in logs, traces and error messages.
- Audit access and material changes proportionately.
- An append-only table alone is not proof of immutable audit history.
- Define retention and deletion rules with legal/privacy input.

## 7. Authentication and security

- Enforce authorisation server-side; hiding UI controls is not access control.
- Apply least privilege and tenant/patient isolation.
- Use MFA for clinician and admin accounts.
- Use short-lived access tokens and rotating refresh tokens if token-based auth is selected.
- Provide session expiry and device/session revocation.
- Do not store sensitive tokens in localStorage.
- Use managed secrets and key-management services in deployed environments.
- Apply TLS and encryption at rest.
- Run dependency, secret, static and dynamic security checks as appropriate.
- Threat-model offline devices, shared devices and local data.

## 8. AI engineering

- Route AI requests through a dedicated gateway/provider abstraction.
- Treat model output as untrusted input.
- Validate structured output against schemas.
- Require authorised human review before clinical write-back.
- Preserve source content and AI provenance.
- Enforce access control during retrieval, not only after generation.
- Evaluate quality and safety on representative datasets.
- Provide a non-AI fallback for core workflows.
- Avoid logging prompts or outputs containing patient data unless explicitly approved and protected.

## 9. Offline and distributed systems

- Every sync mutation needs identity, version and idempotency metadata.
- Use explicit sync states and visible error handling.
- Conflict policies must be domain-specific.
- HLC timestamps are ordering aids, not clinical authority.
- Design for duplicate, delayed and out-of-order delivery.
- Support device revocation and stolen-device procedures.
- Test network partitions, retries, partial sync and process restarts.
- Never use last-write-wins indiscriminately for clinical records.

## 10. Testing

Expected test layers:

- Unit tests for domain rules.
- Integration tests for database and service adapters.
- Contract tests for APIs and events.
- End-to-end tests for critical user journeys.
- Concurrency tests for booking and idempotency.
- Failure-injection tests for workers, network and provider outages.
- Security tests for authorisation and data isolation.
- Migration tests using representative synthetic data.

Critical acceptance areas include note persistence, calendar consistency, duplicate booking prevention, patient isolation, prescription conflicts, payment webhook idempotency and offline sync reconciliation.

Coverage percentages are indicators, not proof of correctness.

## 11. Observability and operations

- Use structured logs with correlation/request IDs.
- Avoid sensitive payloads in logs.
- Instrument service health, latency, error rates, queue lag and sync failures.
- Use traces across asynchronous boundaries where practical.
- Define actionable alerts and runbooks.
- Define and test backup, restore, RPO and RTO before making resilience claims.
- Track infrastructure cost drivers, especially video, storage, egress, logs and managed services.

## 12. Documentation

Update relevant docs when changing:
- Architecture or domain boundaries.
- API/event contracts.
- Database schema or migrations.
- Security/privacy behaviour.
- Operational procedures.
- Deployment requirements.
- Known defects and accepted risks.

Use ADRs for material architecture decisions. Mark proposals and implemented features distinctly.
