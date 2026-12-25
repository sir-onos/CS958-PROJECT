-- The audit log (ADR-002, section 8). The application can add entries. It cannot read, change or
-- delete them. A superuser or migration_owner still could, so this is not tamper-proof.

CREATE SCHEMA audit;
COMMENT ON SCHEMA audit IS 'Shared audit log. The application can add entries and nothing else.';

-- No foreign keys: the log must stand on its own, and must not block changes to other tables.
CREATE TABLE audit.audit_event (
    id              uuid PRIMARY KEY DEFAULT uuidv7(),
    occurred_at     timestamptz NOT NULL DEFAULT clock_timestamp(),
    tenant_id       uuid,
    actor_person_id uuid,
    action          text NOT NULL CHECK (action ~ '^[a-z_]+(\.[a-z_]+)+$'),
    outcome         text NOT NULL CHECK (outcome IN ('success', 'refused', 'failed')),
    resource_type   text,
    resource_id     uuid,
    -- Every position that allowed the action, because one person can hold several.
    position_ids    uuid[] NOT NULL DEFAULT '{}',
    purpose         text,
    correlation_id  text
);
COMMENT ON TABLE audit.audit_event IS
    'Append-only for the application. tenant_id is empty only for events with no clinic yet, such as a failed sign-in. Never store secrets or clinical content.';
CREATE INDEX audit_event_tenant_time_idx ON audit.audit_event (tenant_id, occurred_at);

-- There is deliberately no SELECT policy on the log. The entry must also match the current clinic
-- and person, so a bug cannot blame someone else.
ALTER TABLE audit.audit_event ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit.audit_event FORCE ROW LEVEL SECURITY;
CREATE POLICY append_as_current_context ON audit.audit_event FOR INSERT
    WITH CHECK (tenant_id IS NOT DISTINCT FROM identity.current_tenant_id()
                AND actor_person_id IS NOT DISTINCT FROM identity.current_person_id());

GRANT USAGE ON SCHEMA audit TO app_runtime;
-- No SELECT, UPDATE, DELETE or TRUNCATE. id and occurred_at are left out, so the database always
-- sets the time. INSERT ... RETURNING does not work here, because it needs SELECT.
GRANT INSERT (tenant_id, actor_person_id, action, outcome, resource_type, resource_id,
              position_ids, purpose, correlation_id) ON audit.audit_event TO app_runtime;
