-- Organisations, people, staff access and clinic isolation (ADR-002).
--
-- Runs as migration_owner. The application connects as app_runtime, which owns nothing here and
-- cannot bypass row-level security (RLS). Create the roles first: database/roles/create-roles.sql.
--
-- Rules every later migration must follow (TenancySchemaTests checks all four):
--   1. A tenant-owned table has "tenant_id uuid NOT NULL", and RLS both ENABLED and FORCED.
--   2. A table without tenant_id is a documented global exception.
--   3. app_runtime cannot update tenant_id, and has no DELETE right unless it is listed in the test.
--   4. A foreign key between tenant-owned tables includes tenant_id, so a row cannot point at
--      another clinic's data.

COMMENT ON SCHEMA identity IS 'Owned by the Identity module: people, organisations, staff membership and permissions.';

-- ---------------------------------------------------------------------------------------------
-- Request context
-- ---------------------------------------------------------------------------------------------
-- The application sets these inside each transaction, from the signed-in session and never from
-- client input:
--   select set_config('app.current_tenant_id', ?, true)
--   select set_config('app.current_person_id', ?, true)
-- The third argument must be true. With false, the value stays on the pooled connection and the
-- next request would see this clinic's rows.
--
-- After such a transaction ends, a reused connection returns '' and not NULL. nullif turns that
-- back into NULL, so that a missing context matches no rows instead of raising a cast error.

CREATE FUNCTION identity.current_tenant_id() RETURNS uuid
    LANGUAGE sql STABLE PARALLEL SAFE
    RETURN nullif(current_setting('app.current_tenant_id', true), '')::uuid;

CREATE FUNCTION identity.current_person_id() RETURNS uuid
    LANGUAGE sql STABLE PARALLEL SAFE
    RETURN nullif(current_setting('app.current_person_id', true), '')::uuid;

-- ---------------------------------------------------------------------------------------------
-- Global tables (no tenant_id)
-- ---------------------------------------------------------------------------------------------

-- Every clinic session can read this table, so it must never hold a name, phone number or email.
-- Names live on the clinic's own rows. Login details arrive with the sign-in decision, in a table
-- of their own.
CREATE TABLE identity.person (
    id         uuid PRIMARY KEY DEFAULT uuidv7(),
    created_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE identity.person IS
    'Global. One row per human, whether staff, patient or both. Never add names or contact details here.';

CREATE TABLE identity.organisation (
    id         uuid PRIMARY KEY DEFAULT uuidv7(),
    name       text NOT NULL CHECK (btrim(name) <> ''),
    status     text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'locked')),
    created_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE identity.organisation IS 'Global. One row per tenant. Its id is the tenant_id used everywhere else.';

CREATE TABLE identity.permission (
    code        text PRIMARY KEY CHECK (code ~ '^[a-z_]+\.[a-z_]+$'),
    description text NOT NULL
);
COMMENT ON TABLE identity.permission IS 'Global. The actions that application code checks for.';

CREATE TABLE identity.permission_set (
    code        text PRIMARY KEY CHECK (code ~ '^[a-z_]+$'),
    description text NOT NULL
);
COMMENT ON TABLE identity.permission_set IS 'Global. Bundles of permissions, defined by the application and not by clinics.';

CREATE TABLE identity.permission_set_permission (
    permission_set_code text NOT NULL REFERENCES identity.permission_set (code),
    permission_code     text NOT NULL REFERENCES identity.permission (code),
    PRIMARY KEY (permission_set_code, permission_code)
);
COMMENT ON TABLE identity.permission_set_permission IS 'Global. Which permissions each set contains.';

-- Release 1a uses seven sets. Later sets are added as rows in a new migration.
INSERT INTO identity.permission_set (code, description) VALUES
    ('front_desk',            'Register patients and book them into published slots'),
    ('schedule_management',   'Create clinics, sessions and slots'),
    ('clinical_read',         'Read clinical information'),
    ('clinical_write',        'Write clinical information'),
    ('staff_management',      'Add staff and give them positions'),
    ('clinician_approval',    'Check and approve clinicians'),
    ('organisation_settings', 'Change the organisation''s settings');

INSERT INTO identity.permission (code, description) VALUES
    ('patient.read',         'See patient names, contact details and other non-clinical details'),
    ('patient.register',     'Register a patient and correct their non-clinical details'),
    ('appointment.read',     'See appointments, without the clinical reason'),
    ('appointment.book',     'Book, move and cancel appointments'),
    ('schedule.manage',      'Create and change clinics, sessions and slots'),
    ('clinical_record.read', 'Read clinical notes, history and the clinical reason for a booking'),
    ('clinical_record.write','Write clinical notes'),
    ('staff.read',           'See staff, their positions and their registrations'),
    ('staff.manage',         'Add staff, define positions and assign them'),
    ('clinician.approve',    'Approve or suspend a clinician'),
    ('organisation.manage',  'Change organisation settings');

INSERT INTO identity.permission_set_permission (permission_set_code, permission_code) VALUES
    ('front_desk',            'patient.read'),
    ('front_desk',            'patient.register'),
    ('front_desk',            'appointment.read'),
    ('front_desk',            'appointment.book'),
    ('schedule_management',   'appointment.read'),
    ('schedule_management',   'schedule.manage'),
    ('clinical_read',         'patient.read'),
    ('clinical_read',         'appointment.read'),
    ('clinical_read',         'clinical_record.read'),
    ('clinical_write',        'clinical_record.write'),
    ('staff_management',      'staff.read'),
    ('staff_management',      'staff.manage'),
    ('clinician_approval',    'staff.read'),
    ('clinician_approval',    'clinician.approve'),
    ('organisation_settings', 'organisation.manage');

-- ---------------------------------------------------------------------------------------------
-- Staff (tenant-owned)
-- ---------------------------------------------------------------------------------------------

CREATE TABLE identity.membership (
    id           uuid PRIMARY KEY DEFAULT uuidv7(),
    tenant_id    uuid NOT NULL REFERENCES identity.organisation (id),
    person_id    uuid NOT NULL REFERENCES identity.person (id),
    display_name text NOT NULL CHECK (btrim(display_name) <> ''),
    starts_at    timestamptz NOT NULL DEFAULT now(),
    ends_at      timestamptz CHECK (ends_at >= starts_at),
    -- Lets other tables prove that a membership belongs to this clinic and this person.
    UNIQUE (tenant_id, id, person_id)
);
COMMENT ON TABLE identity.membership IS 'Tenant-owned. A person working at an organisation. Being a patient is recorded separately.';
-- Someone who leaves and returns gets a new row, so the earlier dates are kept.
CREATE UNIQUE INDEX membership_one_open_per_person
    ON identity.membership (tenant_id, person_id) WHERE ends_at IS NULL;
CREATE INDEX membership_person_idx ON identity.membership (person_id);

CREATE TABLE identity.position (
    id         uuid PRIMARY KEY DEFAULT uuidv7(),
    tenant_id  uuid NOT NULL REFERENCES identity.organisation (id),
    title      text NOT NULL CHECK (btrim(title) <> ''),
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (tenant_id, id)
);
COMMENT ON TABLE identity.position IS 'Tenant-owned. The organisation''s own job title. Code never checks the title, only permissions.';
CREATE UNIQUE INDEX position_title_unique ON identity.position (tenant_id, lower(title));

CREATE TABLE identity.position_permission_set (
    tenant_id           uuid NOT NULL,
    position_id         uuid NOT NULL,
    permission_set_code text NOT NULL REFERENCES identity.permission_set (code),
    PRIMARY KEY (tenant_id, position_id, permission_set_code),
    FOREIGN KEY (tenant_id, position_id) REFERENCES identity.position (tenant_id, id)
);
COMMENT ON TABLE identity.position_permission_set IS 'Tenant-owned. Which permission sets a position includes.';

CREATE TABLE identity.position_assignment (
    id            uuid PRIMARY KEY DEFAULT uuidv7(),
    tenant_id     uuid NOT NULL,
    membership_id uuid NOT NULL,
    person_id     uuid NOT NULL,
    position_id   uuid NOT NULL,
    approved_by   uuid NOT NULL REFERENCES identity.person (id),
    starts_at     timestamptz NOT NULL DEFAULT now(),
    ends_at       timestamptz CHECK (ends_at >= starts_at),
    CONSTRAINT position_assignment_not_self_approved CHECK (approved_by <> person_id),
    FOREIGN KEY (tenant_id, membership_id, person_id) REFERENCES identity.membership (tenant_id, id, person_id),
    FOREIGN KEY (tenant_id, position_id) REFERENCES identity.position (tenant_id, id)
);
COMMENT ON TABLE identity.position_assignment IS
    'Tenant-owned. Gives a member a position between two dates. One person can hold several positions.';
CREATE INDEX position_assignment_membership_idx ON identity.position_assignment (tenant_id, membership_id);
CREATE INDEX position_assignment_position_idx ON identity.position_assignment (tenant_id, position_id, person_id);

CREATE TABLE identity.professional_registration (
    id                  uuid PRIMARY KEY DEFAULT uuidv7(),
    tenant_id           uuid NOT NULL,
    membership_id       uuid NOT NULL,
    person_id           uuid NOT NULL,
    regulator           text NOT NULL CHECK (btrim(regulator) <> ''),
    registration_number text NOT NULL CHECK (btrim(registration_number) <> ''),
    status              text NOT NULL DEFAULT 'pending'
                        CHECK (status IN ('pending', 'approved', 'rejected', 'suspended', 'lapsed')),
    last_checked_at     timestamptz,
    approved_by         uuid REFERENCES identity.person (id),
    UNIQUE (tenant_id, membership_id, regulator),
    CONSTRAINT professional_registration_not_self_approved CHECK (approved_by <> person_id),
    CONSTRAINT professional_registration_approval_complete
        CHECK (status <> 'approved' OR (approved_by IS NOT NULL AND last_checked_at IS NOT NULL)),
    FOREIGN KEY (tenant_id, membership_id, person_id) REFERENCES identity.membership (tenant_id, id, person_id)
);
COMMENT ON TABLE identity.professional_registration IS
    'Tenant-owned. A clinician''s registration with a regulator such as the GMC or MDCN. Approval never carries to another organisation.';

-- ---------------------------------------------------------------------------------------------
-- Row-level security: clinic isolation
-- ---------------------------------------------------------------------------------------------
-- ENABLE applies policies to ordinary roles. FORCE applies them to the table owner as well.

ALTER TABLE identity.membership ENABLE ROW LEVEL SECURITY;
ALTER TABLE identity.membership FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON identity.membership
    USING (tenant_id = identity.current_tenant_id())
    WITH CHECK (tenant_id = identity.current_tenant_id());
-- At sign-in no clinic is chosen yet, so a person may list their own memberships and nothing else.
-- This stops applying as soon as a clinic is chosen.
CREATE POLICY own_memberships_before_choosing ON identity.membership FOR SELECT
    USING (identity.current_tenant_id() IS NULL AND person_id = identity.current_person_id());

ALTER TABLE identity.position ENABLE ROW LEVEL SECURITY;
ALTER TABLE identity.position FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON identity.position
    USING (tenant_id = identity.current_tenant_id())
    WITH CHECK (tenant_id = identity.current_tenant_id());

ALTER TABLE identity.position_permission_set ENABLE ROW LEVEL SECURITY;
ALTER TABLE identity.position_permission_set FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON identity.position_permission_set
    USING (tenant_id = identity.current_tenant_id())
    WITH CHECK (tenant_id = identity.current_tenant_id());

ALTER TABLE identity.position_assignment ENABLE ROW LEVEL SECURITY;
ALTER TABLE identity.position_assignment FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON identity.position_assignment
    USING (tenant_id = identity.current_tenant_id())
    WITH CHECK (tenant_id = identity.current_tenant_id());

ALTER TABLE identity.professional_registration ENABLE ROW LEVEL SECURITY;
ALTER TABLE identity.professional_registration FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON identity.professional_registration
    USING (tenant_id = identity.current_tenant_id())
    WITH CHECK (tenant_id = identity.current_tenant_id());

-- ---------------------------------------------------------------------------------------------
-- Row-level security: nobody approves themselves or raises their own access
-- ---------------------------------------------------------------------------------------------
-- RESTRICTIVE policies are combined with tenant_isolation using AND, so they only take rights away.
-- With no current person the comparisons give NULL, and the write is refused.

CREATE POLICY not_own_membership ON identity.membership AS RESTRICTIVE FOR UPDATE
    USING (person_id <> identity.current_person_id());

CREATE POLICY approver_is_current_person ON identity.position_assignment AS RESTRICTIVE FOR INSERT
    WITH CHECK (approved_by = identity.current_person_id());
CREATE POLICY not_own_assignment ON identity.position_assignment AS RESTRICTIVE FOR UPDATE
    USING (person_id <> identity.current_person_id());

-- Adding a permission set to a position you hold would raise your own access.
CREATE POLICY not_own_position ON identity.position_permission_set AS RESTRICTIVE FOR INSERT
    WITH CHECK (identity.current_person_id() IS NOT NULL
                AND NOT EXISTS (
                    SELECT 1 FROM identity.position_assignment a
                    WHERE a.tenant_id = position_permission_set.tenant_id
                      AND a.position_id = position_permission_set.position_id
                      AND a.person_id = identity.current_person_id()
                      AND (a.ends_at IS NULL OR a.ends_at > now())));

-- Clinicians may enter their own registration, but only as pending.
CREATE POLICY starts_pending ON identity.professional_registration AS RESTRICTIVE FOR INSERT
    WITH CHECK (status = 'pending' AND approved_by IS NULL);
CREATE POLICY not_own_registration ON identity.professional_registration AS RESTRICTIVE FOR UPDATE
    USING (person_id <> identity.current_person_id())
    WITH CHECK (status <> 'approved' OR approved_by = identity.current_person_id());

-- ---------------------------------------------------------------------------------------------
-- Rights for the application
-- ---------------------------------------------------------------------------------------------
-- Rows are ended, not deleted. UPDATE is granted by column, so ownership and approval history
-- cannot be rewritten. Creating or locking an organisation has no grant yet: it arrives with the
-- platform operator's setup tool.

GRANT USAGE ON SCHEMA identity TO app_runtime;

GRANT SELECT ON identity.organisation, identity.permission, identity.permission_set,
    identity.permission_set_permission TO app_runtime;
GRANT SELECT, INSERT ON identity.person TO app_runtime;

GRANT SELECT, INSERT ON identity.membership, identity.position, identity.position_assignment,
    identity.professional_registration TO app_runtime;
GRANT UPDATE (display_name, ends_at) ON identity.membership TO app_runtime;
GRANT UPDATE (title) ON identity.position TO app_runtime;
GRANT UPDATE (ends_at) ON identity.position_assignment TO app_runtime;
GRANT UPDATE (status, last_checked_at, approved_by) ON identity.professional_registration TO app_runtime;
GRANT SELECT, INSERT, DELETE ON identity.position_permission_set TO app_runtime;
