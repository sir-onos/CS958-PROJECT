-- One login per person, linked to a separate patient record at each organisation (ADR-002).
-- Follows the rules for tenant-owned tables at the top of V2.

CREATE SCHEMA patients;
COMMENT ON SCHEMA patients IS 'Owned by the Patients module.';

-- Names, date of birth and contact details are added with patient registration. When they are,
-- phone and email must not be unique: family members can share them.
CREATE TABLE patients.patient_record (
    id         uuid PRIMARY KEY DEFAULT uuidv7(),
    tenant_id  uuid NOT NULL REFERENCES identity.organisation (id),
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (tenant_id, id)
);
COMMENT ON TABLE patients.patient_record IS
    'Tenant-owned. One organisation''s own record of a patient. It can exist before the patient has a login.';

CREATE TABLE patients.patient_link (
    id                uuid PRIMARY KEY DEFAULT uuidv7(),
    tenant_id         uuid NOT NULL,
    patient_record_id uuid NOT NULL,
    person_id         uuid NOT NULL REFERENCES identity.person (id),
    linked_at         timestamptz NOT NULL DEFAULT now(),
    unlinked_at       timestamptz CHECK (unlinked_at >= linked_at),
    -- Lets an appointment prove that it names the right person.
    UNIQUE (tenant_id, id, person_id),
    FOREIGN KEY (tenant_id, patient_record_id) REFERENCES patients.patient_record (tenant_id, id)
);
COMMENT ON TABLE patients.patient_link IS
    'Tenant-owned. Connects a person''s one login to this organisation''s record of them. Unlinking keeps the row as history.';
CREATE UNIQUE INDEX patient_link_one_open_per_person
    ON patients.patient_link (tenant_id, person_id) WHERE unlinked_at IS NULL;
CREATE UNIQUE INDEX patient_link_one_open_per_record
    ON patients.patient_link (tenant_id, patient_record_id) WHERE unlinked_at IS NULL;

ALTER TABLE patients.patient_record ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients.patient_record FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON patients.patient_record
    USING (tenant_id = identity.current_tenant_id())
    WITH CHECK (tenant_id = identity.current_tenant_id());

ALTER TABLE patients.patient_link ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients.patient_link FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON patients.patient_link
    USING (tenant_id = identity.current_tenant_id())
    WITH CHECK (tenant_id = identity.current_tenant_id());

GRANT USAGE ON SCHEMA patients TO app_runtime;
GRANT SELECT, INSERT ON patients.patient_record, patients.patient_link TO app_runtime;
GRANT UPDATE (unlinked_at) ON patients.patient_link TO app_runtime;
