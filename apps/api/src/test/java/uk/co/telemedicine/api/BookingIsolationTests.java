package uk.co.telemedicine.api;

import static org.assertj.core.api.Assertions.assertThat;
import static uk.co.telemedicine.api.TestDatabase.*;

import java.util.List;
import java.util.UUID;
import java.util.function.Function;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;

/**
 * What the database allows for bookings and clinical records, without the API's own checks. The person
 * here works at clinic A and is a patient at both clinics, which is the case that once went wrong.
 */
class BookingIsolationTests {
    private static final List<String> TABLES = List.of("scheduling.clinic_settings", "scheduling.clinician", "scheduling.slot",
            "scheduling.appointment", "scheduling.appointment_clinical_reason", "clinical.consultation_note", "clinical.allergy");

    private UUID clinicA;
    private UUID clinicB;
    private UUID clinician;
    private UUID both;
    private UUID appointmentA;
    private UUID appointmentB;

    @BeforeEach
    void anAppointmentInEachClinic() {
        clinicA = newClinic();
        clinicB = newClinic();
        clinician = newPerson();
        both = newPerson();
        newMembership(clinicA, both);
        appointmentA = fill(clinicA, both);
        appointmentB = fill(clinicB, both);
    }

    /** One row in every table. Returns the appointment. */
    private UUID fill(UUID clinic, UUID patient) {
        var membership = newMembership(clinic, clinician);
        var record = newPatientRecord(clinic);
        var link = link(clinic, record, patient);
        var profile = UUID.randomUUID();
        var slot = UUID.randomUUID();
        asOwner(clinic, "insert into scheduling.clinic_settings (tenant_id, online_booking) values (?, true)", clinic);
        asOwner(clinic, "insert into scheduling.clinician (id, tenant_id, membership_id, person_id, role_title) values (?, ?, ?, ?, 'GP')",
                profile, clinic, membership, clinician);
        asOwner(clinic, "insert into scheduling.slot (id, tenant_id, clinician_id, starts_at) values (?, ?, ?, now())", slot, clinic, profile);
        asOwner(clinic, "insert into clinical.allergy (tenant_id, patient_record_id, substance, reaction, recorded_on) "
                + "values (?, ?, 'Synthetic', 'None', now())", clinic, record);
        var appointment = insert(clinic, null, BOOK, clinic, slot, record, link, patient);
        update(clinic, null, "insert into scheduling.appointment_clinical_reason values (?, ?, 'Private words')", clinic, appointment);
        update(clinic, clinician, "insert into clinical.consultation_note (tenant_id, appointment_id, patient_record_id, author_person_id) "
                + "values (?, ?, ?, ?)", clinic, appointment, record, clinician);
        return appointment;
    }

    private static final String BOOK = "insert into scheduling.appointment (tenant_id, slot_id, patient_record_id, "
            + "patient_link_id, patient_person_id, kind, channel, booked_online, booked_at) "
            + "values (?, ?, ?, ?, ?, 'routine', 'phone', true, now())";

    @Test
    void aClinicSeesOnlyItsOwnRowsAndNoClinicSeesNone() {
        for (var table : TABLES) {
            assertThat(uuids(clinicA, both, "select tenant_id from " + table)).as(table).containsExactly(clinicA);
            assertThat(count(null, both, table)).as(table).isZero();
        }
    }

    @Test
    void someoneWhoIsStaffAndPatientDoesNotSeeTheirOtherClinicFromWork() {
        assertThat(uuids(clinicA, both, "select id from scheduling.appointment")).containsExactly(appointmentA);
        assertThat(update(clinicA, both, "update scheduling.appointment set status = 'cancelled' where id = ?", appointmentB)).isZero();
        assertRefused(clinicA, both, "delete from scheduling.appointment where id = ?", appointmentB).hasMessageContaining("permission denied");
    }

    @Test
    void aPatientSeesTheirOwnAppointmentsEverywhereButCannotChangeThemThatWay() {
        var another = newPerson();
        fill(newClinic(), another);

        assertThat(patientSees(null, both, "select id from scheduling.appointment"))
                .containsExactlyInAnyOrder(appointmentA, appointmentB);
        assertThat(patientSees(null, both, "select tenant_id from patients.patient_link"))
                .containsExactlyInAnyOrder(clinicA, clinicB);
        int changed = asPatient(null, both, app -> app.update("update scheduling.appointment set status = 'cancelled'"));
        assertThat(changed).isZero();
        for (var table : TABLES) {
            if (!table.equals("scheduling.appointment")) {
                assertThat(patientSees(null, both, "select tenant_id from " + table)).as(table).isEmpty();
            }
        }
    }

    @Test
    void insideAClinicAPatientReachesOnlyTheirOwnWordsAndNoClinicalRecords() {
        assertThat(patientSees(clinicA, both, "select appointment_id from scheduling.appointment_clinical_reason")).containsExactly(appointmentA);
        var stranger = newPerson();
        assertThat(patientSees(clinicA, stranger, "select tenant_id from scheduling.appointment_clinical_reason")).isEmpty();
        assertThat(patientSees(clinicA, both, "select tenant_id from clinical.consultation_note")).isEmpty();
        assertThat(patientSees(clinicA, both, "select tenant_id from clinical.allergy")).isEmpty();
    }

    @Test
    void anAppointmentCannotNameTheWrongPersonOrShareATime() {
        var slot = uuids(clinicA, null, "select id from scheduling.slot").getFirst();
        var record = uuids(clinicA, null, "select id from patients.patient_record").getFirst();
        var link = uuids(clinicA, null, "select id from patients.patient_link").getFirst();

        assertRefused(clinicA, null, BOOK, clinicA, slot, record, link, both).hasMessageContaining("appointment_one_per_slot");
        update(clinicA, null, "update scheduling.appointment set status = 'cancelled'");
        assertRefused(clinicA, null, BOOK, clinicA, slot, record, link, newPerson()).hasMessageContaining("foreign key");
        assertRefused(clinicA, null, BOOK, clinicA, slot, newPatientRecord(clinicA), link, both).hasMessageContaining("foreign key");
        assertRefused(clinicA, null, BOOK, clinicA, slot, record, link, null).hasMessageContaining("appointment_link_and_person_together");
        assertThat(update(clinicA, null, BOOK, clinicA, slot, record, link, both)).as("a cancelled time can be booked again").isOne();
    }

    @Test
    void nobodyCanSignOrStartANoteInAnotherName() {
        var record = uuids(clinicA, null, "select id from patients.patient_record").getFirst();

        assertThat(update(clinicA, both, "update clinical.consultation_note set signed_at = now(), signed_by_name = 'x', note = 'x'")).isZero();
        assertRefused(clinicA, both, "insert into clinical.consultation_note (tenant_id, appointment_id, patient_record_id, author_person_id) "
                + "values (?, ?, ?, ?)", clinicA, appointmentA, record, clinician).hasMessageContaining("row-level security");
        assertRefused(clinicA, clinician, "update clinical.consultation_note set author_person_id = ?", both)
                .hasMessageContaining("permission denied");
    }

    private static List<UUID> patientSees(UUID clinic, UUID person, String sql) {
        return asPatient(clinic, person, app -> app.queryForList(sql, UUID.class));
    }

    private static <T> T asPatient(UUID clinic, UUID person, Function<JdbcTemplate, T> work) {
        return inSession(clinic, person, app -> {
            app.queryForList("select set_config('app.current_patient_person_id', ?, true)", person.toString());
            return work.apply(app);
        });
    }

    /** The application cannot write these tables yet. */
    private static void asOwner(UUID clinic, String sql, Object... args) {
        asMigrationOwnerInClinic(clinic, db -> db.update(sql, args));
    }
}
