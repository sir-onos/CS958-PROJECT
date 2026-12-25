# Database

- `roles/create-roles.sql` creates the login roles. A superuser runs it once per database, before Flyway.
- `migrations/` holds the Flyway migrations. They are packaged into the API and run when it starts.

## Roles

| Role | Used by | Can do |
|---|---|---|
| `migration_owner` | Flyway only | Owns the schemas and tables |
| `app_runtime` | The running API | Only what each migration grants. Owns nothing, and cannot bypass row-level security. |
| `backup_reader` | Backups only | Reads everything, including across clinics, and writes nothing |
| `telemedicine` | You, by hand | Superuser. Never use it for the API: PostgreSQL ignores row-level security for superusers. |

The API refuses to start if `DB_USERNAME` is a role that could bypass clinic isolation.

## Setting up an existing local database again

The roles are created only when the database is first created, so a database from Phase 1 does not have them.

- **Docker Compose:** `docker compose -f infrastructure/compose/compose.yaml down -v`, then `up -d --wait`. The `-v` deletes your local database.
- **PostgreSQL installed directly:** drop and create the `telemedicine` database, then run `create-roles.sql` as described at the top of the file.

If your `.env` or shell sets `DB_USERNAME=telemedicine`, remove it.

## How clinic isolation works

Each request runs in one transaction. At its start, the API tells PostgreSQL which clinic and person it is for:

```sql
select set_config('app.current_tenant_id', ?, true);  -- true: forget it when the transaction ends
select set_config('app.current_person_id', ?, true);
```

Policies on each tenant-owned table then hide every other clinic's rows. If the API forgets to set the clinic, no rows are returned. This is a second barrier: queries should still filter by clinic, and the API must still check permissions.

The database separates clinics. It does not check whether a member of staff has the right permission, or whether a patient is in their care. In the API, `ClinicAccess` checks the permission and `Appointments.inCare` checks the patient.

A patient session also sets `app.current_patient_person_id`. While no clinic is set, a separate read-only policy then shows that person's own appointments and clinic links at every clinic. Staff sessions never set it. Do not add it to the clinic policy with `OR`: `BookingIsolationTests` shows what that would open.

## Adding a table

Follow the rules at the top of `V2__create_tenancy_and_staff_access.sql`. `TenancySchemaTests` checks every table, and fails if a new one has no protection.
