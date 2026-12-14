# Architecture Decision Register — Telemedicine Platform V2

**Status:** Authoritative working register  
**Initial market:** United Kingdom; Nigeria is a later, separately assessed expansion.  
**Updated:** 14 December 2026

This register and the linked ADRs are the current source of truth for V2. They supersede conflicting implementation choices in older documents. Earlier material remains in Git history and its strategic ideas are retained in the Master Architecture where still relevant.

## Accepted decisions

| ADR | Decision | Status |
|---|---|---|
| [ADR-001](ADR-001-backend-and-modular-architecture.md) | Java + Spring Boot modular monolith for core; PostgreSQL authoritative | Accepted |
| [ADR-002](ADR-002-tenancy-identity-consent-audit.md) | Tenant ownership, MPI, consent and shared audit are foundational | Accepted foundations |
| [ADR-003](ADR-003-external-integrations.md) | Provider-neutral adapters for specialist integrations | Accepted boundary; vendors deferred |
| [ADR-004](ADR-004-resilience-and-operational-continuity.md) | Tiered resilience and recovery baseline | Accepted; RPO/RTO unvalidated |
| [ADR-005](ADR-005-consultations-and-communication-scope.md) | Explicit consultation participants; no generic chat in Release 1 | Accepted scope |
| ADR-006 | React web client; patient experience mobile-first; API-first | Direction accepted; implementation details may evolve |

## Strategic capabilities retained in target architecture

Python AI services, FHIR interoperability, Rust edge/synchronisation workloads, event streaming, advanced offline capability, native mobile, cloud-native deployment, Kubernetes, and multi-market support remain part of the long-term target where justified. Their sequencing is controlled by the roadmap. They are not cancelled by the Java core decision.

## Explicitly deferred, not rejected

- Python AI gateway/clinical AI and RAG: later workstream; isolated from the Java core.
- FHIR R4 resource mapping, UK profiles and partner exchange: strategic interoperability capability; start with FHIR-aware boundaries and use cases.
- Rust edge/sync and telemetry: later, when offline/edge or performance needs are demonstrated.
- Kafka/Redpanda: later event transport; transactional outbox and versioned event contracts come first.
- Redis: add only for a measured cache, coordination or rate-limit requirement.
- Kubernetes/Terraform and multi-region topology: later operational scale.
- Advanced offline clinical synchronisation: later, with domain-specific conflict and device-security design.
- Video, payment, messaging and storage vendors: select after UK-first diligence.
- Microservice extraction: only when independent scaling, deployment, ownership or fault isolation justifies it.

## Change control

A material architecture change requires a new or superseding ADR with context, decision, alternatives, consequences, security/privacy/clinical safety impact, implementation/verification evidence and status. Do not silently contradict accepted decisions. Label items proposed, accepted, implemented, verified or production-ready accurately.
