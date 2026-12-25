package uk.co.telemedicine.api;

import static org.assertj.core.api.Assertions.assertThat;
import static uk.co.telemedicine.api.TestDatabase.*;

import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/** The staff rules that the database itself enforces: nobody approves themselves or raises their own access. */
class StaffAccessRulesTests {
    private static final String ADD_SET = "insert into identity.position_permission_set values (?, ?, ?)";
    private static final String APPROVE = "update identity.professional_registration "
            + "set status = 'approved', approved_by = ?, last_checked_at = now() where id = ?";

    private UUID clinic;
    private UUID admin;
    private UUID doctor;
    private UUID doctorMembership;
    private UUID doctorPosition;

    @BeforeEach
    void aClinicWithAnAdminAndADoctor() {
        clinic = newClinic();
        admin = newPerson();
        doctor = newPerson();
        newMembership(clinic, admin);
        doctorMembership = newMembership(clinic, doctor);
        doctorPosition = newPosition(clinic, "Doctor");
    }

    @Test
    void releaseOneAHasExactlySevenPermissionSetsAndTheApplicationCannotChangeThem() {
        assertThat(asApp().queryForList("select code from identity.permission_set", String.class))
                .containsExactlyInAnyOrder("front_desk", "schedule_management", "clinical_read", "clinical_write",
                        "staff_management", "clinician_approval", "organisation_settings");
        assertRefused(clinic, admin, "insert into identity.permission_set_permission values ('front_desk', 'clinical_record.read')")
                .hasMessageContaining("permission denied");
    }

    @Test
    void onlyClinicalSetsReachClinicalRecords() {
        assertThat(asApp().queryForList("select distinct permission_set_code from identity.permission_set_permission "
                + "where permission_code like 'clinical_record.%'", String.class))
                .containsExactlyInAnyOrder("clinical_read", "clinical_write");
    }

    @Test
    void aPersonCannotGiveThemselvesAPosition() {
        assertRefused(clinic, doctor, ASSIGN, clinic, doctorMembership, doctor, doctorPosition, doctor)
                .hasMessageContaining("position_assignment_not_self_approved");
        assertRefused(clinic, doctor, ASSIGN, clinic, doctorMembership, doctor, doctorPosition, admin)
                .as("naming someone else as the approver").hasMessageContaining("row-level security");
        assertRefused(clinic, admin, ASSIGN, clinic, doctorMembership, newPerson(), doctorPosition, admin)
                .as("naming the wrong person for the membership").hasMessageContaining("foreign key");
    }

    @Test
    void aPersonCannotExtendTheirOwnAccessButAnotherPersonCanEndIt() {
        var assignment = assign(clinic, admin, doctorMembership, doctor, doctorPosition);

        assertThat(update(clinic, doctor, "update identity.position_assignment set ends_at = null where id = ?", assignment)).isZero();
        assertThat(update(clinic, doctor, "update identity.membership set ends_at = null where id = ?", doctorMembership)).isZero();
        assertThat(update(clinic, null, "update identity.position_assignment set ends_at = now() where id = ?", assignment))
                .as("no known person").isZero();
        assertThat(update(clinic, admin, "update identity.position_assignment set ends_at = now() where id = ?", assignment)).isOne();
    }

    @Test
    void aPersonCannotAddPermissionsToAPositionTheyHold() {
        assign(clinic, admin, doctorMembership, doctor, doctorPosition);

        assertRefused(clinic, doctor, ADD_SET, clinic, doctorPosition, "staff_management")
                .hasMessageContaining("row-level security");
        assertThat(update(clinic, admin, ADD_SET, clinic, doctorPosition, "clinical_read")).isOne();
    }

    @Test
    void onePersonCanHoldSeveralPositions() {
        assign(clinic, admin, doctorMembership, doctor, doctorPosition);
        assign(clinic, admin, doctorMembership, doctor, newPosition(clinic, "Practice manager"));

        assertThat(count(clinic, admin, "identity.position_assignment")).isEqualTo(2);
    }

    @Test
    void aClinicianEntersARegistrationButSomeoneElseApprovesIt() {
        assertRefused(clinic, doctor, "insert into identity.professional_registration (tenant_id, membership_id, person_id, "
                + "regulator, registration_number, status, approved_by, last_checked_at) "
                + "values (?, ?, ?, 'GMC', 'SYNTHETIC', 'approved', ?, now())", clinic, doctorMembership, doctor, admin)
                .hasMessageContaining("row-level security");

        var registration = insert(clinic, doctor, "insert into identity.professional_registration "
                + "(tenant_id, membership_id, person_id, regulator, registration_number) values (?, ?, ?, 'GMC', 'SYNTHETIC')",
                clinic, doctorMembership, doctor);

        assertThat(update(clinic, doctor, APPROVE, doctor, registration)).as("self-approval").isZero();
        assertRefused(clinic, admin, APPROVE, newPerson(), registration)
                .as("naming someone else as the approver").hasMessageContaining("row-level security");
        assertThat(update(clinic, admin, APPROVE, admin, registration)).isOne();
    }
}
