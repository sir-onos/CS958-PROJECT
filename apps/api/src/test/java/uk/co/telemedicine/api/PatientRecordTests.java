package uk.co.telemedicine.api;

import static org.assertj.core.api.Assertions.assertThat;
import static uk.co.telemedicine.api.TestDatabase.*;

import java.util.UUID;
import org.junit.jupiter.api.Test;

class PatientRecordTests {
    @Test
    void onePersonHasASeparateRecordAtEachClinic() {
        var clinicA = newClinic();
        var clinicB = newClinic();
        var patient = newPerson();
        var recordA = newPatientRecord(clinicA);
        link(clinicA, recordA, patient);
        link(clinicB, newPatientRecord(clinicB), patient);

        assertThat(uuids(clinicA, null,
                "select patient_record_id from patients.patient_link where person_id = ?", patient))
                .containsExactly(recordA);
    }

    @Test
    void aClinicCannotLinkOnePersonToTwoRecordsOrOneRecordToTwoPeople() {
        var clinic = newClinic();
        var patient = newPerson();
        var record = newPatientRecord(clinic);
        var link = link(clinic, record, patient);

        assertRefused(clinic, null, LINK, clinic, newPatientRecord(clinic), patient)
                .hasMessageContaining("patient_link_one_open_per_person");
        assertRefused(clinic, null, LINK, clinic, record, newPerson())
                .hasMessageContaining("patient_link_one_open_per_record");

        // A wrong link can be ended and replaced. The first row stays as history.
        assertThat(update(clinic, null, "update patients.patient_link set unlinked_at = now() where id = ?", link)).isOne();
        link(clinic, record, newPerson());
        assertThat(count(clinic, null, "patients.patient_link")).isEqualTo(2);
    }

    @Test
    void workingAtAClinicDoesNotMakeSomeoneItsPatient() {
        var clinic = newClinic();
        var doctor = newPerson();
        newMembership(clinic, doctor);

        assertThat(count(clinic, doctor, "patients.patient_link")).isZero();
        link(clinic, newPatientRecord(clinic), doctor);
        assertThat(count(clinic, doctor, "identity.membership")).isOne();
    }
}
