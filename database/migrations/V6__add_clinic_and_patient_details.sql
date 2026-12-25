-- What booking needs to show: how to reach a clinic, and who a patient is at that clinic.
-- Follows the rules for tenant-owned tables at the top of V2.
--
-- The new NOT NULL columns have no default, so this stops if either table already holds rows. Nothing
-- could create any before this migration, except by hand.

ALTER TABLE identity.organisation
    ADD COLUMN phone     text NOT NULL CHECK (btrim(phone) <> ''),
    ADD COLUMN time_zone text NOT NULL DEFAULT 'Europe/London' CHECK (btrim(time_zone) <> '');
COMMENT ON COLUMN identity.organisation.phone IS 'The number patients call. Not private: every clinic session can read it.';

-- Phone is not unique, because family members can share one.
ALTER TABLE patients.patient_record
    ADD COLUMN full_name     text NOT NULL CHECK (btrim(full_name) <> ''),
    ADD COLUMN date_of_birth date NOT NULL,
    ADD COLUMN phone         text NOT NULL CHECK (btrim(phone) <> ''),
    ADD COLUMN clinic_number text NOT NULL CHECK (btrim(clinic_number) <> ''),
    ADD CONSTRAINT patient_record_clinic_number_unique UNIQUE (tenant_id, clinic_number);
COMMENT ON COLUMN patients.patient_record.clinic_number IS 'This clinic''s own number for the patient. Not an NHS or CHI number.';

-- Lets an appointment prove that its patient record, link and person all belong together.
ALTER TABLE patients.patient_link
    ADD CONSTRAINT patient_link_names_its_record UNIQUE (tenant_id, id, person_id, patient_record_id);

-- ---------------------------------------------------------------------------------------------
-- Patient sessions (ADR-002, 1.10)
-- ---------------------------------------------------------------------------------------------
-- Only a patient session sets app.current_patient_person_id. Staff sessions never set it, so someone
-- who is both cannot see their own patient data through their work.

CREATE FUNCTION identity.current_patient_person_id() RETURNS uuid
    LANGUAGE sql STABLE PARALLEL SAFE
    RETURN nullif(current_setting('app.current_patient_person_id', true), '')::uuid;

-- Before a clinic is chosen, a patient can list which clinics they belong to, and nothing else.
-- The same idea as own_memberships_before_choosing for staff.
CREATE POLICY own_links_before_choosing ON patients.patient_link FOR SELECT
    USING (identity.current_tenant_id() IS NULL
           AND unlinked_at IS NULL
           AND person_id = identity.current_patient_person_id());
