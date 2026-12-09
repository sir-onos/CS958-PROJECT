# Telemedicine Platform V2 — Handover Pack

**Status:** Working baseline, 9 December 2026  
**Purpose:** Establish a durable, reviewable source of truth for the V2 redevelopment.  
**Important:** This pack records the agreed direction and known context. It is not evidence that any feature is implemented, validated, clinically safe, or production-ready.

## How to use this pack

1. Put this folder in the new ChatGPT Project as project reference material.
2. Copy the Markdown files into the repository under `docs/architecture/` (or another agreed documentation location).
3. Connect/open the repository in Codex.
4. Start with the read-only assignment in `CODEX_WORKING_INSTRUCTIONS.md`.
5. Update `LEGACY_SYSTEM_AUDIT.md` only after Codex has inspected the actual repository.
6. Record material architecture decisions and changes in `ADR_REGISTER.md`.

## Document index

| Document | Purpose |
|---|---|
| `MASTER_ARCHITECTURE.md` | Product vision, architecture, domains, technology direction and constraints |
| `ADR_REGISTER.md` | Architectural decisions, rationale, alternatives and open questions |
| `IMPLEMENTATION_ROADMAP.md` | Phased delivery programme and phase gates |
| `LEGACY_SYSTEM_AUDIT.md` | Audit template for the dissertation implementation; findings remain unverified |
| `ENGINEERING_STANDARDS.md` | Coding, API, data, testing, security and Git standards |
| `CODEX_WORKING_INSTRUCTIONS.md` | Operating rules and initial read-only Codex assignment |
| `TECHNICAL_DEBT.md` | Known defects, risks and items to verify |
| `ENGINEERING_LEARNING_LOG.md` | Deliberate technology-learning goals and evidence of learning |

## Status vocabulary

Use these labels consistently:

- **Proposed:** under consideration; not approved.
- **Agreed baseline:** current direction, subject to repository audit and ADR review.
- **Implemented:** code exists.
- **Verified:** tested against stated acceptance criteria.
- **Production-ready:** formally assessed for the intended operating environment, security, resilience, clinical safety and regulatory obligations.

Do not use “complete”, “secure”, “compliant”, “scalable” or “production-ready” without evidence and an explicit scope.

## Project guardrails

- Preserve the legacy implementation as a reference until its replacement has been assessed.
- Do not rewrite the whole application in one operation.
- Audit before migration.
- Keep the core TypeScript application independently runnable without Rust, Python AI, Kafka/Redpanda, Redis or Kubernetes.
- PostgreSQL is the intended authoritative transactional store; exact schema and migration must follow the audit.
- Clinical records and patient safety take precedence over convenience, novelty or technology demonstrations.
- Use synthetic data for development and UAT unless a formally approved environment and lawful basis permit otherwise.
- AI output must be reviewed by an authorised human before it becomes part of a clinical record.
- Advanced technologies are deliberate learning objectives, but must be introduced behind stable interfaces and measurable acceptance criteria.
