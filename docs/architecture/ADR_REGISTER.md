# Architecture Decision Register — Telemedicine Platform V2

**Status:** Active working baseline  
**Date:** 14 December 2026  
**Initial market:** United Kingdom; Nigeria is a later, separately assessed expansion.

This register supersedes conflicting technology and sequencing statements in earlier V2 architecture material. The earlier register is retained in Git history. Future changes to accepted decisions require a new ADR or an explicit superseding decision.

## Accepted decisions

| ID | Decision | Status |
|---|---|---|
| ADR-001 | Java + Spring Boot modular monolith; PostgreSQL | Accepted |
| ADR-002 | Tenant ownership, MPI, consent and shared audit are foundational | Accepted foundations |
| ADR-003 | Integrations use provider adapters; vendors remain unselected | Accepted boundary |
| ADR-004 | Tiered resilience baseline | Accepted baseline; RPO/RTO provisional |
| ADR-005 | Consultation participant model; no generic chat in Release 1 | Accepted scope |
| ADR-006 | React web application, mobile-first patient experience | Direction accepted; detailed client implementation to validate |

## Superseded / deferred directions

- The previous TypeScript/Node core direction is superseded by ADR-001. TypeScript may still be used for the React frontend.
- Microservice extraction, Rust edge services, Python AI services, Kafka/Redpanda, Kubernetes, regional deployment cells and advanced offline synchronisation are future options, not Phase 1 dependencies.
- The transactional outbox is a baseline capability for reliable asynchronous hand-off where needed; it does not imply that a broker is required.
- FHIR R4 interoperability remains a strategic direction. Profiles and implementation guides are deferred until the target UK interoperability use cases and partners are known.
- Billing is a thin local domain; payment gateway selection is deferred.
- Video and notification delivery providers are deferred behind adapters.
- UK-first is the initial regulatory and operational context. Nigeria requires a separate assessment; do not apply a generic multi-jurisdiction compliance claim.

## Rules for future decisions

An ADR records context, decision, alternatives, consequences, security/privacy/clinical safety impact, implementation/verification evidence, date and reviewers. Label decisions **proposed**, **accepted**, **superseded** or **rejected**. Do not label an unimplemented decision as implemented or production-ready.
