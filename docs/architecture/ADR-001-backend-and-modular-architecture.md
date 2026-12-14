# ADR-001 — Backend Platform and Modular Architecture

**Status:** Accepted  
**Date:** 14 December 2026  
**Scope:** Core backend and module boundaries

## Context
The legacy prototype split workflows across several Express services and databases, creating consistency and operational challenges. The V2 core needs reliable transactions and clear domain boundaries. Delivery is largely solo/part-time, with a January 2027 foundation milestone. The developer is learning Java. The language decision is settled; this ADR does not reopen it.

## Decision
Use **Java + Spring Boot** as a **modular monolith** for core transactional healthcare workflows, with **PostgreSQL** as the authoritative store. The frontend may use TypeScript; do not build the backend twice.

Use supported, pinned Java/Spring versions; Spring Security, Bean Validation, JUnit 5, Testcontainers, OpenAPI and one migration tool (Flyway or Liquibase). Use Spring Data JPA/Hibernate where useful and explicit SQL where appropriate.

Initial domain modules: Identity/access; Patients/MPI; Scheduling; Consultations; Clinical records; Pharmacy; Communication/notifications; Operations/organisations; Billing records. Implement only those needed by the first vertical slice.

## Boundary enforcement
- Each module owns its domain model, application services and persistence writes.
- No direct cross-module writes to internal tables.
- Cross-module calls use public application interfaces or explicit versioned event contracts.
- Avoid cycles.
- Verify modules with Spring Modulith and ArchUnit in CI.
- Document schema/table ownership; prefer PostgreSQL schemas per module where practical.
- Evaluate separate DB roles/grants. If one role is used initially, document the limitation and test application-level boundaries.

## Alternatives
- Microservices from outset: rejected for initial core due to distributed transaction, deployment and operational overhead before workflows/team capacity justify them.
- Unstructured monolith: rejected because ownership and future change become difficult.
- TypeScript/Node core: not selected. Java/Spring Boot is accepted; reconsider only with concrete evidence of material incompatibility.

## Validation spike — pass/fail
This validates Spring architecture/tooling, not Java versus TypeScript. Pass when:
1. App starts using documented local commands.
2. PostgreSQL starts via Compose and clean migrations apply.
3. At least two sample modules are recognised and verified.
4. A deliberately introduced forbidden dependency fails architecture tests/CI.
5. A Testcontainers database integration test passes.
6. OpenAPI is generated and reachable.
7. CI builds/tests from a clean checkout.

## Consequences
The core has simpler deployment and coherent transactions while module boundaries remain enforceable. Microservice extraction is a future option, not a promised outcome; justify it with independent scaling, deployment, ownership or fault-isolation needs.
