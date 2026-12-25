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

Flyway migrations are stored centrally in `database/migrations` and packaged by Maven into the API artifact. V2 to V4 add organisations, staff access, patient records and the audit log. There are no endpoints or Java code for these tables yet. Roles and clinic isolation are described in `database/README.md`.
