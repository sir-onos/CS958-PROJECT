# ADR-002 — Tenancy, Patient Identity, Consent and Audit

**Status:** Foundational decision  
**Date:** 14 December 2026

## Context
The platform is UK-first, with Nigeria later. Multiple organisations may use it; patient records need controlled identity resolution and access. Tenant ownership, consent, provenance and audit cannot be bolted on after clinical workflows exist.

## Decision

### Tenant ownership
Every tenant-owned row has explicit ownership, normally `tenant_id`; document global-data exceptions. Derive tenant context from authenticated server-side membership, never arbitrary client input. Enforce tenant-scoped queries and deny cross-tenant access by default. Test isolation. Physical strategy (shared schema, schema per tenant, database per tenant) is deferred; evaluate PostgreSQL RLS as defence in depth.

### Master Patient Index
Separate internal patient IDs from external identifiers and assigning authority/organisation. Store validity and provenance. Support duplicate warnings and candidate matching. Never auto-merge uncertain matches. Controlled linking and merge/unmerge retain history and audit. Do not assume NHS number is always present, valid or sufficient. Advanced probabilistic matching can wait; minimal identity structure cannot.

### Consent
Model subject, purpose/scope, status, capture time/effective period, capture method/evidence/provenance, responsible actor and withdrawal history as appropriate. Consent is distinct from authentication and role permission. Consultation presence does not grant clinical-record access. Define separate governance for students/observers and recording/transcription. Recording/transcription is off by default.

### Audit
Shared audit is platform infrastructure; modules must not bypass it. Capture relevant sensitive-record access, clinical changes/corrections, identity link/merge, consent and participant changes, prescription approval and security-significant events. Include actor, action, time, tenant, resource reference, outcome and context/purpose where appropriate. Do not log secrets or full clinical payloads. Append-only storage alone is not tamper-proof; restrict privileges, monitor and define retention/protection.

## UK-first gates
Use synthetic data in development/UAT. Complete DPIA before real patient data. Define retention and secure disposal (including backups and derived data), SAR export process and living clinical hazard log. Assess UK GDPR, Data Protection Act 2018, applicable NHS and clinical safety obligations for intended use/deployment. Nigeria requires separate assessment.

## Deferred
Physical tenant isolation topology, advanced MPI matching, final legal consent wording, detailed FHIR profiles and production retention durations requiring clinical/legal input. Deferral does not permit omitting foundational data structures and checks.
