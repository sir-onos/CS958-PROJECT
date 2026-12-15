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

Set `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` to connect to an existing local PostgreSQL instance. Compose defaults are for local development only; use a private `.env` for any non-local setup.

## Verify

```powershell
$env:MAVEN_CONFIG = '-Dmaven.repo.local="D:\DEV SPACE\.maven-repository"'
..\..\mvnw.cmd --batch-mode verify
```

The database integration test starts an isolated PostgreSQL container through Testcontainers and is skipped when Docker is unavailable. CI runs the same test with Docker available.

## Module and persistence scope

Spring Modulith recognises the Identity and Scheduling module boundaries and verifies the package graph. These are boundary-only skeleton modules, required for the Phase 1 architecture validation; no identity, patient, appointment, or clinical workflow is implemented yet.

Flyway migrations are stored centrally in `database/migrations` and packaged by Maven into the API artifact. V1 creates the `identity` and `scheduling` PostgreSQL schemas. They establish ownership locations but are not a security boundary. Phase 1 uses one database role; production role separation and grants remain future security work.
