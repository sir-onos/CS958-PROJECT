# Repository Agent Instructions — Telemedicine Platform V2

These instructions apply to all work in this repository. Read before making changes.

## Mandatory architecture reading
1. `docs/architecture/MASTER_ARCHITECTURE.md` — full strategic vision.
2. `docs/architecture/ADR_REGISTER.md` and linked ADR-001 through ADR-005 — accepted decisions.
3. `docs/architecture/IMPLEMENTATION_ROADMAP.md` — current build sequence.
4. `docs/architecture/ENGINEERING_STANDARDS.md` — implementation standards.
5. `docs/architecture/CODEX_WORKING_INSTRUCTIONS.md` — detailed agent workflow.
6. `docs/architecture/LEGACY_SYSTEM_AUDIT.md` — legacy source findings and verification limits.

## Conflict resolution
- Accepted ADRs govern specific technical decisions.
- Master Architecture preserves the long-term target vision.
- Roadmap controls what is built now.
- Engineering Standards control implementation quality.
- Legacy code and old documents describe historical state; they do not override accepted V2 decisions.

**Core backend is Java + Spring Boot modular monolith with PostgreSQL.** Do not implement a TypeScript backend. TypeScript remains valid for React/frontend code.

**Do not interpret deferred as cancelled.** Python AI, FHIR interoperability, Rust edge/offline, event streaming, native mobile, cloud-native infrastructure and future Nigeria expansion remain strategic capabilities in the Master Architecture and roadmap. They are not all Phase 1 dependencies.

## Current task discipline
- Inspect Git status, branch and repository structure before changes.
- Preserve legacy code, user changes and branch history.
- Work in small, reviewable increments; do not commit or push unless asked.
- The immediate task is documentation alignment followed by the Java/Spring Boot walking skeleton. Do not jump to AI, Rust, Kafka, Kubernetes, full FHIR server, generic chat or vendor integrations.
- Never claim tests passed unless actually run.
- Explain meaningful code, design decisions, tests and failure modes so the developer learns while building.
- Use synthetic data only in development/UAT.
- Tenant ownership, MPI, consent, audit and module enforcement are foundational.
