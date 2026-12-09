# Telemedicine Platform V2

**Status:** Phase 1 structure scaffold. No V2 application workflows are implemented in this branch.

This branch retains the dissertation implementation in `BACKEND/` and `frontend/` for audit and migration reference. The V2 workspace is being established in the approved modular-monolith direction. See [architecture and handover documents](docs/architecture/README_HANDOVER.md).

## V2 structure

- `apps/`: web, API, and future patient mobile app
- `packages/`: shared contracts, validation, configuration and tooling packages
- `services/`: optional Python and Rust workloads, kept separate from the core
- `database/`: planned schema, migrations and synthetic seeds
- `infrastructure/`: local development and later deployment/operations assets
- `docs/architecture/`: V2 handover, architecture, ADRs, roadmap, standards and legacy audit

PostgreSQL is the approved target for core transactional data. Exact framework versions, package manager, schema, and deployment choices remain subject to Phase 0 discovery and open ADRs. Empty directories contain placeholders only. No dependencies, application code, database migrations, or workflows have been added.
