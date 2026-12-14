# ADR-005 — Consultation Participants and Communication Scope

**Status:** Release 1 scope accepted  
**Date:** 14 December 2026

## Context
Consultations may involve a lead consultant, specialist, supervised junior doctor, medical student/observer and patient, each with different responsibility and access. Presence does not grant access to all clinical records. Generic chat introduces safeguarding, retention, attachment, escalation and support obligations.

## Decision

### Consultation participants
Model participant identity, role/type, responsibility, permission and consent basis/evidence, invitation/join/leave timestamps/status and audit history. Lead clinician accountability remains explicit unless a defined handover changes it. Supervision and trainee/observer restrictions are explicit. Authorisation is server-side. Student/observer presence alone grants no clinical-record access. Recording/transcription is off by default and requires separate consent/policy.

### Release 1
No generic internal chat. Consultation-linked notes and structured clinical documentation only where needed for the first workflow. Basic workflow notifications may be included without sensitive clinical details. Notifications are not clinical records or substitutes for urgent clinical communication.

### Later
Consider secure asynchronous patient-clinician messaging after core workflow and governance validation. Clinician-to-clinician chat/care-team conversations follow only after access, retention, safeguarding, audit, escalation and responsibility requirements are defined. Defer continuous CareTeam model until MPI and consent foundations exist; current relationships must not preclude it.

## Consequences
Release 1 remains focused on auditable consultation workflows. Participant permissions and consent must be tested, not merely represented in UI.
