# API foundation

## Run locally

From this directory:

```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-25.0.5.1"
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
$env:MAVEN_CONFIG = '-Dmaven.repo.local="D:\DEV SPACE\.maven-repository"'
..\..\mvnw.cmd spring-boot:run
```

The default JDBC URL targets `localhost:5432/telemedicine`. Start PostgreSQL with Compose from the repository root:

```powershell
docker compose -f infrastructure/compose/compose.yaml up -d --wait
```

Then open `http://localhost:8080/actuator/health`, `http://localhost:8080/actuator/health/readiness`, or `http://localhost:8080/swagger-ui.html`. OpenAPI JSON is at `http://localhost:8080/v3/api-docs`.

If you have a local database from Phase 1, set it up again first: see `database/README.md`.

Set `DB_URL`, `DB_USERNAME` and `DB_PASSWORD` (the API's role), and `DB_MIGRATION_USERNAME` and `DB_MIGRATION_PASSWORD` (Flyway's role) to use another PostgreSQL instance. Compose defaults are for local development only; use a private `.env` for any non-local setup.

## Try it with made-up people

There is no sign-in provider yet, so the API above answers "Please sign in" to everything. To use it with the web app, start PostgreSQL as above and run the local demo instead:

```powershell
..\..\mvnw.cmd spring-boot:test-run
```

Then follow "Use the Java API" in `apps/web/README.md`. The demo adds two made-up clinics, and its tokens let anyone be a made-up person. It is always 10:08 in the morning there. What you book stays in the database, and each new day starts with new clinics. To start again sooner, run `Invoke-RestMethod -Method Post http://localhost:8080/demo/reset`. Earlier demo clinics are left in the database, unused.

The demo cannot run in a live setup. Its code is in `src/test`, which Maven does not package, so the deployed application does not contain it. It also refuses a database on another computer, and only answers this computer.

## Verify

```powershell
$env:MAVEN_CONFIG = '-Dmaven.repo.local="D:\DEV SPACE\.maven-repository"'
..\..\mvnw.cmd --batch-mode verify
```

The database tests start an isolated PostgreSQL 18 container through Testcontainers. They need Docker, and fail without it. CI also fails if any test is skipped. To run only the module checks without Docker, add `-Dtest=ArchitectureTests`.

## Module and persistence scope

| Module | Holds |
|---|---|
| `identity` | Sessions, clinics, staff and permissions. `ClinicAccess` is the way in for staff. |
| `patients` | Patient records and links. `PatientAccess` is the way in for patients. |
| `scheduling` | Times, booking and the clinic's day. `Appointments` decides who is in whose care. |
| `clinical` | Consultation notes, allergies and earlier visits |
| `audit` | The log the application can only add to |
| `web` | Reads the session from each request, and turns failures into the contract's problems |

Spring Modulith checks which modules may use which. Classes that are not `public` are private to their module.

Flyway migrations are stored centrally in `database/migrations` and packaged by Maven into the API artifact. Roles and clinic isolation are described in `database/README.md`.

## Working with a clinic's data

All clinic work goes through `ClinicAccess.perform`. It sets the clinic and person for one transaction, checks the permission, and logs any refusal:

```java
clinicAccess.perform(session, Permission.PATIENT_REGISTER, access -> {
    // queries here see only this clinic's rows
    auditLog.recordSuccess("patient.registered", "patient_record", id, access.allowedByPositions());
    return id;
});
```

`perform` does not check the patient. Code that opens a record must first call `Appointments.inCare`, which refuses unless the patient has an appointment with this clinician that is not cancelled, and refuses a clinician's own record.

Patients go through `PatientAccess` in the same way. With no clinic chosen, the database shows a patient their own appointments at every clinic, read-only. Inside a clinic it does not separate one patient from another, so the code must check that a row is theirs.

A controller takes a `ClinicSession` or a `PatientSession` as a parameter. Everything under `/api` needs one. The chosen sign-in provider will implement `SessionVerifier`.

## Not built

- Sign-in, and video calls: those addresses answer 503 for now.
- Screens and endpoints for publishing times, registering patients, managing staff or recording allergies.
- Requests that a clinic approves. Booking is direct.
