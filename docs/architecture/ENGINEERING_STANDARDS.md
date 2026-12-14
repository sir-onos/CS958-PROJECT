# Engineering Standards — Telemedicine Platform V2

**Scope:** Engineering rules for the current Java/Spring Boot core, React/TypeScript client and future bounded services.

## 1. General
- Prefer simple, explicit, reviewable designs.
- Keep changes small and independently testable.
- Do not add dependencies, services, databases or infrastructure without a concrete reason.
- Never commit secrets, real patient data, private keys or production dumps.
- Use synthetic data in development and UAT.
- Keep the core independently runnable without Python AI, Rust, Redis, Kafka/Redpanda, video/payment providers or Kubernetes.

## 2. Backend — Java/Spring Boot
- Use supported, pinned Java and Spring Boot versions; record toolchain and build wrapper.
- Keep controllers thin; put use cases in application services and domain rules in domain code.
- Validate all untrusted input at boundaries (Bean Validation or justified equivalent).
- Use explicit transaction boundaries and clear error responses.
- Avoid arbitrary cross-module dependencies and cross-module table writes.
- Use Spring Modulith verification and ArchUnit rules in CI.
- Keep vendor SDKs and external payloads in adapters.
- Do not add a second backend implementation in TypeScript.

## 3. Frontend — React/TypeScript
- Use strict TypeScript settings for frontend code.
- Keep domain rules out of presentational components.
- Validate API responses and user input at trust boundaries.
- Use generated or contract-aligned API clients where practical.
- Enforce all permissions server-side; hidden UI controls are not access control.
- Avoid storing sensitive tokens or clinical data in insecure browser storage.

## 4. Future Python and Rust services
- Python is the intended ecosystem for dedicated AI/ML workloads.
- Rust may be used for bounded edge/sync or telemetry workloads when justified.
- Services communicate through documented, versioned contracts; do not share database writes.
- Each service must be optional to core operation unless an explicit ADR says otherwise.
- Provide health, observability, authentication, timeouts, idempotency and failure behaviour.

## 5. APIs, events and FHIR
- Document HTTP APIs with OpenAPI and version breaking changes.
- Define event ownership, unique event ID, schema version and idempotent consumers.
- Use transactional outbox for durable asynchronous hand-off where needed.
- Assume at-least-once delivery; tolerate duplicates and out-of-order events.
- Keep internal domain models distinct from FHIR resources and external contracts.
- FHIR mappings/profiles must be tied to actual interoperability use cases and validated against selected implementation guides.

## 6. Database and data integrity
- PostgreSQL is authoritative for core transactional data.
- Use version-controlled migrations and database constraints where appropriate.
- Document module/schema/table ownership.
- Every tenant-owned row has explicit tenant ownership; global-data exceptions are documented.
- Preserve patient identity provenance and clinical authorship/history.
- Never silently overwrite clinical records or auto-merge uncertain patient identities.
- Keep external network calls outside database transactions.
- Plan staged, reversible migrations; do not run destructive transformations without approval and backup.

## 7. Security, privacy and audit
- Least privilege, deny-by-default and server-side authorisation.
- Tenant and patient isolation tests are mandatory.
- Clinician/admin MFA before real deployment.
- Secrets outside source control; use managed secrets/key management in deployed environments.
- TLS and encryption at rest appropriate to deployment.
- Audit in-scope sensitive access and material changes; do not log secrets or full clinical payloads.
- DPIA before real patient data; define retention/disposal and SAR export process.
- Maintain a living clinical hazard log.
- An append-only table alone is not proof of tamper-proof audit.

## 8. AI safety
- Treat model output as untrusted input.
- Validate structured output against schemas.
- Preserve source content/provenance and model/version.
- Enforce authorisation during retrieval.
- Require authorised human review before clinical write-back.
- Evaluate quality and safety on representative, governed datasets.
- Provide a non-AI fallback for core workflows.

## 9. Offline and distributed systems
- Every sync mutation needs identity, version and idempotency metadata.
- Conflict policies are domain-specific; no blanket last-write-wins for clinical records.
- Design for duplicate, delayed and out-of-order delivery.
- Include device revocation and lost/stolen-device procedures.
- Browser storage is not automatically encrypted.
- Test partitions, retries, partial sync and process restarts before enabling offline clinical workflows.

## 10. Testing
- Unit tests for domain rules.
- Integration tests for database and adapters.
- Contract tests for APIs/events/FHIR mappings.
- End-to-end tests for critical journeys.
- Security tests for tenant, patient and role boundaries.
- Concurrency/idempotency tests for booking and writes.
- Failure-injection tests for external dependencies and asynchronous workers.
- Migration tests using synthetic data.
- Developer writes or actively reviews tests for clinical write paths.
Coverage percentage is not proof of correctness.

## 11. Resilience and operations
- Bounded timeouts; safe retries with backoff/jitter; idempotency.
- Structured logs with correlation IDs and sensitive-data redaction.
- Health/readiness and actionable monitoring.
- Automated encrypted backups, documented retention and tested restore.
- Replication is not backup.
- Define RPO/RTO from business/clinical risk; test before making claims.
- Maintain incident, downtime and recovery procedures appropriate to deployment.

## 12. Git and documentation
- Work on feature branches and pull requests; protect the V2 baseline and master.
- Preserve uncommitted changes; no force-push or destructive rewrite without approval.
- Keep commits focused; review generated code and dependency changes.
- Update ADRs for material decisions and docs for API/schema/security/operational changes.
- Distinguish proposed, accepted, implemented, tested, verified and production-ready.
