-- Creates the database login roles. Run once per database, by a superuser, BEFORE Flyway.
--
-- It is not a Flyway migration because Flyway itself signs in as one of these roles, and because
-- creating roles needs rights that no role used by the application should hold.
--
-- Docker Compose and the tests both run this same file when a new PostgreSQL container starts.
-- To run it by hand, set the three environment variables below, then:
--   psql -v ON_ERROR_STOP=1 -U <superuser> -d telemedicine -f database/roles/create-roles.sql

\set ON_ERROR_STOP on
\getenv migration_owner_password MIGRATION_OWNER_PASSWORD
\getenv app_runtime_password APP_RUNTIME_PASSWORD
\getenv backup_reader_password BACKUP_READER_PASSWORD

BEGIN;

-- Flyway only. Owns the schemas and tables.
CREATE ROLE migration_owner LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS
    PASSWORD :'migration_owner_password';

-- The running API. Owns nothing, and gets only the rights that each migration grants it.
CREATE ROLE app_runtime LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS
    PASSWORD :'app_runtime_password';

-- Backups only. Without BYPASSRLS, pg_dump stops with an error on tables that force row-level security.
CREATE ROLE backup_reader LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE BYPASSRLS
    PASSWORD :'backup_reader_password';
GRANT pg_read_all_data TO backup_reader;
ALTER ROLE backup_reader SET default_transaction_read_only = on;

-- PostgreSQL lets every role connect and create temporary tables by default. Allow only these three.
REVOKE ALL ON DATABASE :"DBNAME" FROM PUBLIC;
GRANT CONNECT ON DATABASE :"DBNAME" TO migration_owner, app_runtime, backup_reader;

-- Flyway creates one schema per module, and keeps its history table in "public".
GRANT CREATE ON DATABASE :"DBNAME" TO migration_owner;
GRANT USAGE, CREATE ON SCHEMA public TO migration_owner;

COMMIT;
