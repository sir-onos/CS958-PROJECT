-- Consultation notes and allergies. All of it is clinical information.
-- Follows the rules for tenant-owned tables at the top of V2.
--
-- The database cannot tell a clinician from a receptionist at the same clinic. The API checks
-- clinical_record.read or clinical_record.write, and that the patient is in the clinician's care.

CREATE SCHEMA clinical;
COMMENT ON SCHEMA clinical IS 'Owned by the Clinical module.';

CREATE TABLE clinical.consultation_note (
    tenant_id         uuid NOT NULL,
    appointment_id    uuid NOT NULL,
    patient_record_id uuid NOT NULL,
    author_person_id  uuid NOT NULL REFERENCES identity.person (id),
    note              text NOT NULL DEFAULT '' CHECK (char_length(note) <= 20000),
    version           integer NOT NULL DEFAULT 1 CHECK (version >= 1),
    signed_at         timestamptz,
    -- The name as it was when they signed.
    signed_by_name    text,
    PRIMARY KEY (tenant_id, appointment_id),
    CONSTRAINT consultation_note_signature_complete
        CHECK ((signed_at IS NULL) = (signed_by_name IS NULL) AND (signed_at IS NULL OR note ~ '\S')),
    -- The note cannot be about a different patient from the appointment.
    FOREIGN KEY (tenant_id, appointment_id, patient_record_id)
        REFERENCES scheduling.appointment (tenant_id, id, patient_record_id)
);
COMMENT ON TABLE clinical.consultation_note IS
    'Tenant-owned. CLINICAL. One note per appointment. Only its author can change a draft, and nobody can change a signed note.';
CREATE INDEX consultation_note_record_idx ON clinical.consultation_note (tenant_id, patient_record_id);

CREATE TABLE clinical.allergy (
    id                uuid PRIMARY KEY DEFAULT uuidv7(),
    tenant_id         uuid NOT NULL,
    patient_record_id uuid NOT NULL,
    substance         text NOT NULL CHECK (btrim(substance) <> ''),
    reaction          text NOT NULL CHECK (btrim(reaction) <> ''),
    recorded_on       date NOT NULL,
    FOREIGN KEY (tenant_id, patient_record_id) REFERENCES patients.patient_record (tenant_id, id)
);
COMMENT ON TABLE clinical.allergy IS 'Tenant-owned. CLINICAL. Allergies recorded at this clinic only.';
CREATE INDEX allergy_record_idx ON clinical.allergy (tenant_id, patient_record_id);

ALTER TABLE clinical.consultation_note ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinical.consultation_note FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON clinical.consultation_note
    USING (tenant_id = identity.current_tenant_id())
    WITH CHECK (tenant_id = identity.current_tenant_id());

ALTER TABLE clinical.allergy ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinical.allergy FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON clinical.allergy
    USING (tenant_id = identity.current_tenant_id())
    WITH CHECK (tenant_id = identity.current_tenant_id());

-- RESTRICTIVE policies only take rights away.
CREATE POLICY not_for_patient_sessions ON clinical.consultation_note AS RESTRICTIVE
    USING (identity.current_patient_person_id() IS NULL);
CREATE POLICY not_for_patient_sessions ON clinical.allergy AS RESTRICTIVE
    USING (identity.current_patient_person_id() IS NULL);

CREATE POLICY starts_as_own_draft ON clinical.consultation_note AS RESTRICTIVE FOR INSERT
    WITH CHECK (author_person_id = identity.current_person_id() AND signed_at IS NULL);
-- USING looks at the row before the change, so a signed note can never be updated, even by its author.
CREATE POLICY only_own_draft ON clinical.consultation_note AS RESTRICTIVE FOR UPDATE
    USING (author_person_id = identity.current_person_id() AND signed_at IS NULL)
    WITH CHECK (true);

GRANT USAGE ON SCHEMA clinical TO app_runtime;
GRANT SELECT, INSERT ON clinical.consultation_note TO app_runtime;
GRANT UPDATE (note, version, signed_at, signed_by_name) ON clinical.consultation_note TO app_runtime;
-- Recording an allergy is not built yet, so the application can only read them.
GRANT SELECT ON clinical.allergy TO app_runtime;
