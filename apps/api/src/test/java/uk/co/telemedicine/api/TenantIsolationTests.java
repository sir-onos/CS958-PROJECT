package uk.co.telemedicine.api;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static uk.co.telemedicine.api.TestDatabase.*;

import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/** Clinic A must never see or change clinic B's rows. Runs as app_runtime on one reused connection. */
class TenantIsolationTests {
    private static final List<String> TENANT_TABLES = List.of(
            "identity.membership", "identity.position", "identity.position_permission_set",
            "identity.position_assignment", "identity.professional_registration",
            "patients.patient_record", "patients.patient_link");

    private UUID clinicA;
    private UUID clinicB;
    private UUID admin;
    private UUID doctor;
    private UUID membershipB;
    private UUID positionB;

    @BeforeEach
    void oneRowPerTableInEachClinic() {
        clinicA = newClinic();
        clinicB = newClinic();
        admin = newPerson();
        doctor = newPerson();
        fill(clinicA);
        fill(clinicB);
    }

    private void fill(UUID clinic) {
        var membership = newMembership(clinic, doctor);
        var position = newPosition(clinic, "Doctor");
        update(clinic, admin, "insert into identity.position_permission_set values (?, ?, 'clinical_read')", clinic, position);
        assign(clinic, admin, membership, doctor, position);
        insert(clinic, doctor, "insert into identity.professional_registration "
                + "(tenant_id, membership_id, person_id, regulator, registration_number) values (?, ?, ?, 'GMC', 'SYNTHETIC')",
                clinic, membership, doctor);
        link(clinic, newPatientRecord(clinic), newPerson());
        membershipB = membership;
        positionB = position;
    }

    @Test
    void aClinicSeesOnlyItsOwnRowsInEveryTable() {
        for (var table : TENANT_TABLES) {
            assertThat(uuids(clinicA, admin, "select tenant_id from " + table))
                    .as(table).containsExactly(clinicA);
        }
    }

    @Test
    void withNoClinicSetNothingIsVisible() {
        for (var table : TENANT_TABLES) {
            assertThat(count(null, null, table)).as(table).isZero();
        }
    }

    @Test
    void aClinicCannotWriteAnotherClinicsRows() {
        assertRefused(clinicA, admin, "insert into identity.position (tenant_id, title) values (?, 'Intruder')", clinicB)
                .hasMessageContaining("row-level security");
        assertRefused(clinicA, admin, "insert into patients.patient_record (tenant_id) values (?)", clinicB)
                .hasMessageContaining("row-level security");
        assertThat(update(clinicA, admin, "update identity.membership set ends_at = now() where id = ?", membershipB)).isZero();
        assertThat(update(clinicA, admin, "delete from identity.position_permission_set where tenant_id = ?", clinicB)).isZero();
        assertRefused(clinicA, admin, "update identity.position set tenant_id = ?", clinicB)
                .hasMessageContaining("permission denied");
    }

    @Test
    void aRowCannotPointAtAnotherClinicsRow() {
        assertRefused(clinicA, admin, ASSIGN, clinicA, membershipB, doctor, positionB, admin)
                .hasMessageContaining("foreign key");
        assertRefused(clinicA, admin, LINK, clinicA, newPatientRecord(clinicB), newPerson())
                .hasMessageContaining("foreign key");
    }

    @Test
    void beforeChoosingAClinicAPersonSeesOnlyTheirOwnMemberships() {
        newMembership(clinicA, admin);

        assertThat(uuids(null, doctor, "select tenant_id from identity.membership"))
                .containsExactlyInAnyOrder(clinicA, clinicB);
        assertThat(count(null, doctor, "identity.position_assignment")).isZero();
        assertThat(update(null, doctor, "update identity.membership set ends_at = null")).isZero();
        assertRefused(null, doctor, "insert into identity.membership (tenant_id, person_id, display_name) values (?, ?, 'x')",
                clinicA, doctor).hasMessageContaining("row-level security");
    }

    @Test
    void theClinicDoesNotStayOnAReusedConnection() {
        var firstConnection = inSession(clinicA, admin, app -> backendId());
        assertThat(asApp().queryForList("select id from identity.position")).as("after commit").isEmpty();

        assertThatThrownBy(() -> inSession(clinicA, admin, app -> {
            throw new IllegalStateException("application error");
        })).hasMessage("application error");
        assertThat(asApp().queryForList("select id from identity.position")).as("after an exception").isEmpty();

        assertRefused(clinicA, admin, "select 1 / 0");
        assertThat(asApp().queryForList("select id from identity.position")).as("after a database error").isEmpty();

        assertThat(backendId()).as("the pool really did reuse the connection").isEqualTo(firstConnection);
    }

    private static Integer backendId() {
        return asApp().queryForObject("select pg_backend_pid()", Integer.class);
    }
}
