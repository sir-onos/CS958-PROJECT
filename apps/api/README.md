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

## Verify

```powershell
$env:MAVEN_CONFIG = '-Dmaven.repo.local="D:\DEV SPACE\.maven-repository"'
..\..\mvnw.cmd --batch-mode verify
```

The database tests start an isolated PostgreSQL 18 container through Testcontainers. They need Docker, and fail without it. CI also fails if any test is skipped. To run only the module checks without Docker, add `-Dtest=ArchitectureTests`.

## Module and persistence scope

Spring Modulith recognises the Identity and Scheduling module boundaries and verifies the package graph. These are boundary-only skeleton modules, required for the Phase 1 architecture validation; no identity, patient, appointment, or clinical workflow is implemented yet.

Flyway migrations are stored centrally in `database/migrations` and packaged by Maven into the API artifact. V2 to V5 add organisations, staff access, patient records and the audit log. Roles and clinic isolation are described in `database/README.md`.

## Working with a clinic's data

All clinic work goes through `ClinicAccess.perform`. It sets the clinic and person for one transaction, checks the permission, and logs any refusal:

```java
clinicAccess.perform(session, Permission.PATIENT_REGISTER, access -> {
    // queries here see only this clinic's rows
    auditLog.recordSuccess("patient.registered", "patient_record", id, access.allowedByPositions());
    return id;
});
```

There is no sign-in and no endpoint yet, so nothing creates a `ClinicSession` outside the tests. `perform` does not check that a patient is in the person's care: that comes with booking.
