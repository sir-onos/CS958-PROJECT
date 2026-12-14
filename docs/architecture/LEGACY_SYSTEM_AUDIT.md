# Legacy System Audit — Dissertation Implementation

**Status:** Static source audit completed; runtime behaviour and database contents were not verified.  
**Scope:** Read-only inspection of `sir-onos/CS958-PROJECT` on `master`, repository tree and source files.  
**Test/UAT evidence:** Dissertation testing and UAT claims are excluded as evidence per project owner direction. No tests or services were run for this audit.

## 1. Summary

The dissertation implementation is a prototype with React frontends and several independently structured Express/Next.js services. It demonstrates service decomposition and use of multiple persistence technologies, but the code does not consistently implement the documented service boundaries or workflows.

Confirmed high-impact source issues:

- The Zoom consultation service's route module imports a controller under the wrong filename and does not export its router.
- The consultation close handler completes a consultation without persisting or checking clinical notes; note-saving has additional route/body/model mismatches.
- The patient calendar renders static November 2024 markup; its appointment fetch is used only to calculate a count. No clinician calendar implementation was found.
- Authentication, authorization, CORS, and response data handling are inconsistent across services.

The target V2 architecture intentionally changes from the dissertation's distributed prototype to a Java/Spring Boot modular monolith with PostgreSQL authoritative for core transactions. TypeScript remains appropriate for the React web client. The long-term target also retains separate Python AI, FHIR interoperability, Rust edge/offline and event-driven capabilities as phased workstreams. This audit does not recommend copying the legacy service/database split into V2.

## 2. Repository and service inventory

| Area | Source evidence | Static finding |
|---|---|---|
| Main web client | `frontend/src/index.js`, `frontend/src/App.js`, `frontend/src/Routes/AllRoutes.jsx` | Create React App/React Router client; routes are split across the entrypoint and App tree. |
| Auth service | `BACKEND/auth-service/server/index.js`, `client/` | Express/Mongoose auth API and a separate Vite client. Generic user model does not define roles or patient/clinician profiles. |
| Appointment service | `BACKEND/appointment-service/Backend/index.js` | Express/Mongoose patient, doctor, appointment and admin routes. |
| Medical records | `BACKEND/medical-records/src/server.js` | Express/PostgreSQL patient record and test endpoints. |
| Notification service | `BACKEND/notification-service/src/server.js` | Express/SQLite notification API. |
| Zoom consultation | `BACKEND/zoomconsultation-service/src/server.js` | Express/Sequelize/PostgreSQL models and Zoom meeting helper. Route wiring defects prevent confirming a working API. |
| Alternative consultation | `BACKEND/alternative consultation-service/src/` | Separate Next.js/MongoDB/Stream implementation; no integrated appointment lifecycle was found. |

The repository also contains a nested notes-service Next app, duplicate/static calendar pages, generated frontend build output and coverage output. No ADR register, OpenAPI contract, Dockerfile/Compose file, deployment manifest, or CI workflow was found in the inspected tree.

## 3. Data ownership and persistence map

| Domain | Persistence in source | Key caveat |
|---|---|---|
| Accounts | MongoDB in auth service; separate patient/doctor credentials in appointment service; separate user model in alternative consultation | No canonical user/role system or verified identity mapping. |
| Patient/doctor profiles and appointments | MongoDB models in appointment service | Appointment references coexist with appointment ID arrays on patient and doctor documents; creation does not update those arrays. |
| Medical records and tests | PostgreSQL via parameterized `pg` queries | Documentation describes patient_profiles and medical_tests; source also queries consultation_notes, for which no schema/migration was found. |
| Consultations and clinical notes | PostgreSQL through Sequelize | Actor IDs are strings; no visible FK to appointments or clinical record ownership. |
| Notifications | SQLite table | User ID is an unverified string; no visible identity FK. |
| Alternative meetings | MongoDB Meeting/User models and Stream calls | Not linked to the appointment or Zoom consultation persistence model. |

The dissertation describes MongoDB for authentication, SQLite for notifications, and PostgreSQL for a broad clinical data grouping. This is a useful record of the original rationale, not evidence of a clean database-per-service boundary in the implementation.

## 4. Frontend, routes and integrations

- Main frontend declares routes in both `frontend/src/index.js` and `frontend/src/Routes/AllRoutes.jsx`. It has overlapping dashboard/calendar pages and a memory-only AuthContext.
- Appointment pages call a hard-coded Render appointment host. No shared API contract or OpenAPI spec was found.
- The medical-record service exposes patient list/search/detail/full-record and test list/create/result-update routes under `/api`.
- Notification service exposes list-by-user, create and mark-read routes under `/api/notifications`.
- Appointment service exposes registration/login/profile and create/list/update/delete routes.
- Consultation service intends start/end/note endpoints under `/api/consultations`; module wiring currently prevents confirming route startup.
- Integrations include Zoom SDK, Stream Video SDK, and a direct consultation-to-notification HTTP call targeting localhost.
- No email, SMS, payment, pharmacy backend, or FHIR integration was verified in source.

## 5. TCID findings

### TCID2 — clinical notes on consultation close

**Status:** Partially verified by static source inspection; not runtime reproduced.

Evidence:

1. `consultationRoutes.js` requires `controllers/notesController`, while the repository file is `noteController.js`.
2. The route module has no `module.exports = router`, although the server mounts the required module.
3. `POST /:consultationId/notes` obtains the ID from the path, but `saveNotes` reads it from `req.body`.
4. Sequelize marks `createdBy` and `updatedBy` required on both Consultation and ClinicalNotes; create handlers do not supply them.
5. `endConsultation` only updates consultation status/end time and sends notifications. It does not persist or verify notes.
6. The patient consultation UI contains a Notes textarea with no visible persistence action.

These code paths are consistent with the reported persistence failure. The exact runtime failure order depends on service startup/database state.

### TCID3 — patient calendar hydration

**Status:** Partially verified by static source inspection; not runtime reproduced.

`frontend/src/Pages/Patient/Calender.jsx` fetches appointments only to set a total count. It does not pass appointment data to `CalenderApp`. `CalenderApp.jsx` renders static November 2024 markup and static calendar subpages. This does not hydrate calendar events from the fetched appointments.

### TCID4 — clinician calendar hydration

**Status:** Partially verified by static source inspection; not runtime reproduced.

The clinician dashboard fetches appointments for a table, but no clinician calendar page/component was found. The calendar navigation entry is a `#` link. The doctor lookup route is declared at `/doctor/`, while the dashboard calls `/doctor/:doctorId`.

## 6. Security and consistency observations

- Multiple services use permissive `cors()`; medical-record and notification routes show no authentication middleware.
- Appointment creation and list-by-user endpoints are unauthenticated. Update/delete validate a token but do not establish resource ownership.
- Appointment JWT middleware assumes an Authorization header exists and does not bind the decoded subject to the request. Role checks inspect caller-supplied request-body fields.
- Registration/profile handlers return documents containing password hashes; clinician list responses can include those fields.
- The auth service's user model lacks role and profile linkage; browser auth state is in memory while some pages use localStorage tokens/IDs.
- Appointment dates and times are strings. No server-side availability, overlap, timezone or date-order validation is visible.
- Cross-service identifiers have no visible FK/contract-level integrity; notification and consultation side effects are HTTP calls outside a durable outbox.
- Tracked `.env` paths appear in the repository tree. Values were not retrieved; review and rotate if any live secrets were committed.
- No checked-in database migrations were found for the service stores; the consultation service calls Sequelize `sync()` at startup.

## 7. Reusable concepts and migration direction

Reusable discovery inputs: patient/clinician, appointment, consultation, note, test-result and notification concepts; current patient/clinician screens as UX references; parameterized SQL examples; existing video integrations for later provider evaluation.

| Legacy area | V2 direction |
|---|---|
| Duplicate account stores | Reconcile IDs and map to the approved Identity module and role/session model. |
| Mongo appointment/profile data | Map appointments and practitioner/patient profiles into approved module ownership; preserve source IDs and reconcile duplicates/orphans. |
| Consultation and notes | Map encounter/session lifecycle and note provenance together; preserve historical data and define close/finalize semantics. |
| PostgreSQL clinical records/tests | Inventory live schema/data, including undocumented queried tables, before migration. |
| SQLite notifications | Reconcile users and history; map to Communication module and approved persistence. |
| Zoom and Stream paths | Select the V2 provider after requirements, privacy, security and operational review. |
| Duplicate clients and static calendars | Use as UX references; V2 clients should hydrate from documented role-scoped API contracts. |

## 8. Limits and next gate

This report is a source-level audit, not a running-system assessment. No test claims from the dissertation were used. Runtime configuration, actual database contents, deployed API behavior, UAT evidence and the ERD image have not been independently validated. Keep the legacy implementation intact as a reference. Review this audit and the architecture documents before functional migration work.
