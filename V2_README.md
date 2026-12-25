# Telemedicine Platform V2

**Status:** Phase 1 foundation, plus a web prototype of the booking journey that runs on a mock API. No V2 workflow runs against the Java API yet.

This branch preserves the dissertation implementation in `BACKEND/` and `frontend/` for audit and migration reference. V2 starts with a Java/Spring Boot modular monolith and PostgreSQL for core transactions, with a React/TypeScript web client.

## Strategic direction

The long-term target remains mobile-first, API-first, AI-enabled and interoperable. Python AI, FHIR, Rust edge/offline, event streaming, native mobile, cloud-native deployment and future multi-market support remain in the Master Architecture and roadmap. They are phased, not cancelled.

## Existing V2 layout

- `apps/api`: Java/Spring Boot core API (to be implemented)
- `apps/web`: Next.js web client; booking journey on made-up data (see its README)
- `apps/mobile`: future native patient app
- `packages`: shared frontend contracts/tooling where appropriate
- `services/python`: future AI workloads
- `services/rust`: future edge/sync or telemetry workloads
- `database/migrations`: core schema migrations
- `infrastructure/compose`: local development services
- `infrastructure`: future deployment, security and observability assets
- `docs/architecture`: authoritative vision, ADRs, roadmap and standards

Empty directories are placeholders, not implemented components. Do not create a parallel V2 directory tree. Read `AGENTS.md` and `docs/architecture/README_HANDOVER.md` before implementation.
