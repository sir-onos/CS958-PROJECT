# Codex Working Instructions — Telemedicine Platform V2

## 1. Project context

This repository is being evolved from a dissertation telemedicine prototype into a more robust platform. The approved direction is documented in:

- `MASTER_ARCHITECTURE.md`
- `ADR_REGISTER.md`
- `IMPLEMENTATION_ROADMAP.md`
- `ENGINEERING_STANDARDS.md`

Read these documents before undertaking architecture or implementation work. If repository reality conflicts with documentation, report the conflict; do not silently rewrite either.

## 2. Operating principles

1. Inspect before modifying.
2. Work in small, scoped tasks.
3. Preserve existing behaviour unless a change is explicitly approved.
4. Never perform broad rewrites based on vague instructions.
5. Do not invent repository facts; cite file paths, symbols, tests or command output.
6. Distinguish verified findings from assumptions.
7. Do not introduce technologies merely because they appear in the roadmap.
8. Keep the TypeScript core independently runnable without optional services.
9. Never commit secrets, credentials, real patient data or production data.
10. Ask before destructive operations, data migrations, mass renames or deleting files.
11. Do not claim a task is complete until relevant tests and checks have run.
12. Report limitations and failed checks honestly.

## 3. Required response format for engineering tasks

At the end of each task, report:

- **Scope completed**
- **Files changed**
- **Design decisions**
- **Tests/checks run and results**
- **Checks not run and why**
- **Risks or follow-up work**
- **Suggested next bounded task**

Do not report tests as passing if they were not executed.

## 4. Initial assignment — read-only legacy audit

Perform a comprehensive, READ-ONLY technical audit of the existing repository.

Do not modify, delete, rename, restructure or generate replacement application code.

Inspect:
1. Repository structure and application entry points.
2. Frontend architecture, routes and dependencies.
3. Backend services, APIs and business logic.
4. Authentication, authorisation and session management.
5. Database schemas, relationships and persistence mechanisms.
6. Appointment scheduling and calendar functionality.
7. Consultation lifecycle and clinical note persistence.
8. Notification, video and external integrations.
9. Existing tests, UAT documentation and known defects.
10. Docker, environment configuration and deployment setup.

Trace the reported UAT issues:
- **TCID2:** Clinical notes do not consistently persist when consultations close.
- **TCID3/TCID4:** Patient and clinician calendars do not consistently hydrate appointment data.

Produce:
- Verified architecture overview.
- Repository/service inventory.
- API and integration inventory.
- Database and identifier map.
- Test/UAT inventory.
- Defect and technical-debt register.
- Security/privacy/clinical safety observations.
- Reusable component inventory.
- Legacy-to-V2 mapping.
- Migration options and risks.
- Recommended first implementation slice.

For each important finding, provide evidence such as file path, function/class, schema, test or command output. Label findings verified, partially verified, inferred or unknown.

## 5. After the audit

Stop and present findings for review. Do not start the migration or skeleton implementation until the audit has been reviewed and a bounded implementation task has been approved.

## 6. Implementation task discipline

For approved changes:
- State the intended behaviour and acceptance criteria first.
- Identify impacted modules and contracts.
- Add or update tests.
- Make the smallest coherent change.
- Run relevant formatting, lint, type-check, tests and build.
- Review the diff for accidental changes and secrets.
- Update docs/ADRs if architecture or contracts changed.
- Summarise evidence and remaining risks.

## 7. Safety and data handling

Treat all healthcare-related data as sensitive. Use synthetic fixtures. Do not copy data to external AI services or logs without explicit approval and an appropriate privacy/security assessment. Never weaken authentication, authorisation, audit or validation merely to make a test pass.
