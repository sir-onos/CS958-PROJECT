-- Clinicians' published times, and the appointments booked into them (ADR-002, 1.10 and 3.11).
-- Follows the rules for tenant-owned tables at the top of V2.

COMMENT ON SCHEMA scheduling IS 'Owned by the Scheduling module: clinicians'' times and appointments.';

CREATE TABLE scheduling.clinic_settings (
    tenant_id      uuid PRIMARY KEY REFERENCES identity.organisation (id),
    online_booking boolean NOT NULL DEFAULT false,
    slot_minutes   integer NOT NULL DEFAULT 20 CHECK (slot_minutes BETWEEN 5 AND 240)
);
COMMENT ON TABLE scheduling.clinic_settings IS
    'Tenant-owned. Without a row, patients cannot book online at this clinic.';

CREATE TABLE scheduling.clinician (
    id             uuid PRIMARY KEY DEFAULT uuidv7(),
    tenant_id      uuid NOT NULL,
    membership_id  uuid NOT NULL,
    person_id      uuid NOT NULL,
    role_title     text NOT NULL CHECK (btrim(role_title) <> ''),
    online_booking boolean NOT NULL DEFAULT false,
    UNIQUE (tenant_id, id),
    UNIQUE (tenant_id, membership_id),
    FOREIGN KEY (tenant_id, membership_id, person_id) REFERENCES identity.membership (tenant_id, id, person_id)
);
COMMENT ON TABLE scheduling.clinician IS
    'Tenant-owned. A member of staff who sees patients. role_title is shown to patients and gives no access.';

CREATE TABLE scheduling.slot (
    id           uuid PRIMARY KEY DEFAULT uuidv7(),
    tenant_id    uuid NOT NULL,
    clinician_id uuid NOT NULL,
    starts_at    timestamptz NOT NULL,
    UNIQUE (tenant_id, id),
    UNIQUE (tenant_id, clinician_id, starts_at),
    FOREIGN KEY (tenant_id, clinician_id) REFERENCES scheduling.clinician (tenant_id, id)
);
COMMENT ON TABLE scheduling.slot IS
    'Tenant-owned. A published time. Whether it is free is worked out from appointments and never stored, so the two cannot disagree.';
CREATE INDEX slot_time_idx ON scheduling.slot (tenant_id, starts_at);

CREATE TABLE scheduling.appointment (
    id                uuid PRIMARY KEY DEFAULT uuidv7(),
    tenant_id         uuid NOT NULL,
    slot_id           uuid NOT NULL,
    patient_record_id uuid NOT NULL,
    -- Both are empty for a patient who has no login. Linking one later must fill them in.
    patient_link_id   uuid,
    patient_person_id uuid,
    status            text NOT NULL DEFAULT 'booked'
                      CHECK (status IN ('booked', 'arrived', 'in_consultation', 'seen', 'cancelled')),
    -- A general category that reception may see. A value never names a condition.
    kind              text NOT NULL CHECK (kind IN ('new_problem', 'follow_up', 'routine')),
    channel           text NOT NULL CHECK (channel IN ('video', 'phone', 'in_person')),
    booked_online     boolean NOT NULL,
    booked_at         timestamptz NOT NULL,
    -- Goes up with every change, so that a change based on an old view is refused.
    version           integer NOT NULL DEFAULT 1 CHECK (version >= 1),
    UNIQUE (tenant_id, id),
    -- Lets a consultation note prove that it is about the right patient.
    UNIQUE (tenant_id, id, patient_record_id),
    CONSTRAINT appointment_link_and_person_together CHECK ((patient_link_id IS NULL) = (patient_person_id IS NULL)),
    FOREIGN KEY (tenant_id, slot_id) REFERENCES scheduling.slot (tenant_id, id),
    FOREIGN KEY (tenant_id, patient_record_id) REFERENCES patients.patient_record (tenant_id, id),
    FOREIGN KEY (tenant_id, patient_link_id, patient_person_id, patient_record_id)
        REFERENCES patients.patient_link (tenant_id, id, person_id, patient_record_id)
);
COMMENT ON TABLE scheduling.appointment IS
    'Tenant-owned. Never add clinical information: reception reads this table, and a patient reads their own rows at every clinic.';
-- The database itself prevents double booking, however many requests arrive at once.
CREATE UNIQUE INDEX appointment_one_per_slot ON scheduling.appointment (tenant_id, slot_id) WHERE status <> 'cancelled';
CREATE INDEX appointment_person_idx ON scheduling.appointment (patient_person_id);
CREATE INDEX appointment_record_idx ON scheduling.appointment (tenant_id, patient_record_id);

CREATE TABLE scheduling.appointment_clinical_reason (
    tenant_id      uuid NOT NULL,
    appointment_id uuid NOT NULL,
    reason         text NOT NULL CHECK (reason ~ '\S' AND char_length(reason) <= 500),
    PRIMARY KEY (tenant_id, appointment_id),
    FOREIGN KEY (tenant_id, appointment_id) REFERENCES scheduling.appointment (tenant_id, id)
);
COMMENT ON TABLE scheduling.appointment_clinical_reason IS
    'Tenant-owned. CLINICAL. The patient''s own description. Read only with clinical_record.read and the patient in the reader''s care.';

CREATE TABLE scheduling.booking_attempt (
    tenant_id       uuid NOT NULL,
    person_id       uuid NOT NULL REFERENCES identity.person (id),
    idempotency_key uuid NOT NULL,
    slot_id         uuid NOT NULL,
    kind            text NOT NULL,
    channel         text NOT NULL,
    appointment_id  uuid NOT NULL,
    PRIMARY KEY (tenant_id, person_id, idempotency_key),
    FOREIGN KEY (tenant_id, appointment_id) REFERENCES scheduling.appointment (tenant_id, id)
);
COMMENT ON TABLE scheduling.booking_attempt IS
    'Tenant-owned. What was asked for with each Idempotency-Key, so that a retry returns the first booking.';

-- ---------------------------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------------------------

ALTER TABLE scheduling.clinic_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE scheduling.clinic_settings FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON scheduling.clinic_settings
    USING (tenant_id = identity.current_tenant_id())
    WITH CHECK (tenant_id = identity.current_tenant_id());

ALTER TABLE scheduling.clinician ENABLE ROW LEVEL SECURITY;
ALTER TABLE scheduling.clinician FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON scheduling.clinician
    USING (tenant_id = identity.current_tenant_id())
    WITH CHECK (tenant_id = identity.current_tenant_id());

ALTER TABLE scheduling.slot ENABLE ROW LEVEL SECURITY;
ALTER TABLE scheduling.slot FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON scheduling.slot
    USING (tenant_id = identity.current_tenant_id())
    WITH CHECK (tenant_id = identity.current_tenant_id());

ALTER TABLE scheduling.appointment ENABLE ROW LEVEL SECURITY;
ALTER TABLE scheduling.appointment FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON scheduling.appointment
    USING (tenant_id = identity.current_tenant_id())
    WITH CHECK (tenant_id = identity.current_tenant_id());
-- A patient's own appointments at every clinic: read-only, and only while no clinic is chosen.
-- Never fold this into tenant_isolation with OR. A clinician who is also a patient could then see, and
-- change, their own appointment at another clinic from a staff session.
CREATE POLICY own_appointments_before_choosing ON scheduling.appointment FOR SELECT
    USING (identity.current_tenant_id() IS NULL
           AND patient_person_id = identity.current_patient_person_id());

ALTER TABLE scheduling.appointment_clinical_reason ENABLE ROW LEVEL SECURITY;
ALTER TABLE scheduling.appointment_clinical_reason FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON scheduling.appointment_clinical_reason
    USING (tenant_id = identity.current_tenant_id())
    WITH CHECK (tenant_id = identity.current_tenant_id());
-- A patient session can reach only what that patient wrote.
CREATE POLICY patients_only_their_own ON scheduling.appointment_clinical_reason AS RESTRICTIVE
    USING (identity.current_patient_person_id() IS NULL
           OR EXISTS (SELECT 1 FROM scheduling.appointment a
                      WHERE a.tenant_id = appointment_clinical_reason.tenant_id
                        AND a.id = appointment_clinical_reason.appointment_id
                        AND a.patient_person_id = identity.current_patient_person_id()));

ALTER TABLE scheduling.booking_attempt ENABLE ROW LEVEL SECURITY;
ALTER TABLE scheduling.booking_attempt FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON scheduling.booking_attempt
    USING (tenant_id = identity.current_tenant_id() AND person_id = identity.current_person_id())
    WITH CHECK (tenant_id = identity.current_tenant_id() AND person_id = identity.current_person_id());

-- ---------------------------------------------------------------------------------------------
-- Rights for the application
-- ---------------------------------------------------------------------------------------------
-- Settings, clinicians and slots are read-only for now. Their write rights arrive with the screens for
-- managing a schedule. An appointment's patient can never be changed.

GRANT USAGE ON SCHEMA scheduling TO app_runtime;
GRANT SELECT ON scheduling.clinic_settings, scheduling.clinician, scheduling.slot TO app_runtime;
GRANT SELECT, INSERT ON scheduling.appointment, scheduling.appointment_clinical_reason,
    scheduling.booking_attempt TO app_runtime;
GRANT UPDATE (slot_id, status, version) ON scheduling.appointment TO app_runtime;
