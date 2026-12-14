# Telemedicine Platform V2 — Architecture Documentation

**Status:** Current working source of truth  
**Initial market:** UK; Nigeria later with separate assessment.

## Read in this order
1. `MASTER_ARCHITECTURE.md` — full strategic vision and target-state capabilities.
2. `ADR_REGISTER.md` — accepted decisions and explicit deferrals.
3. ADR-001 through ADR-005 — detailed decision records.
4. `IMPLEMENTATION_ROADMAP.md` — current sequencing and phase gates.
5. `CODEX_WORKING_INSTRUCTIONS.md` — detailed agent operating rules.
6. `ENGINEERING_STANDARDS.md` — implementation quality rules.
7. `LEGACY_SYSTEM_AUDIT.md` and `TECHNICAL_DEBT.md` — source findings and known risks.
8. `ENGINEERING_LEARNING_LOG.md` — developer learning evidence.

Repository-level agent instructions are in `/AGENTS.md`.

## Authority and status vocabulary
Accepted ADRs govern specific decisions. Master Architecture governs strategic intent. Roadmap governs sequencing. Engineering Standards govern implementation. Legacy source and old decisions are historical evidence, not authority for V2.

Use Proposed, Accepted, Implemented, Tested, Verified and Production-ready accurately. Do not claim implementation, compliance, clinical safety, resilience or production readiness without evidence.

## Core guardrails
- Preserve legacy source as a reference until migration is assessed.
- Java/Spring Boot is the chosen core backend; React/TypeScript is the web client.
- The long-term Python AI, FHIR, Rust, event streaming, offline, mobile and cloud vision remains in scope as phased capabilities.
- UK is the first market; Nigeria requires separate later assessment.
- Tenant ownership, MPI, consent, audit and enforceable module boundaries are foundational.
- Use synthetic data in development/UAT.
- Clinical records require provenance, authorisation and human accountability.
- Do not build every target capability in the first release.
