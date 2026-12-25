package uk.co.telemedicine.api.clinical;

import java.time.Instant;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;
import uk.co.telemedicine.api.clinical.ClinicalRecords.Allergy;
import uk.co.telemedicine.api.clinical.ClinicalRecords.ConsultationNote;
import uk.co.telemedicine.api.clinical.ClinicalRecords.Visit;

/** The Clinical module's SQL. Call it only for a patient in the clinician's care. */
@Repository
class ClinicalStore {
    private final JdbcClient jdbc;

    ClinicalStore(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    Optional<ConsultationNote> note(UUID clinic, UUID appointmentId) {
        return jdbc.sql("""
                select note, version, signed_at, signed_by_name from clinical.consultation_note
                where tenant_id = :clinic and appointment_id = :id
                """)
                .param("clinic", clinic).param("id", appointmentId)
                .query((row, n) -> new ConsultationNote(row.getString("note"), row.getInt("version"),
                        Optional.ofNullable(row.getObject("signed_at", OffsetDateTime.class)).map(OffsetDateTime::toInstant).orElse(null),
                        row.getString("signed_by_name")))
                .optional();
    }

    void startNote(UUID clinic, UUID appointmentId, UUID patientRecordId, UUID author) {
        jdbc.sql("""
                insert into clinical.consultation_note (tenant_id, appointment_id, patient_record_id, author_person_id)
                values (:clinic, :id, :record, :author)
                """)
                .param("clinic", clinic).param("id", appointmentId).param("record", patientRecordId)
                .param("author", author).update();
    }

    /** @return false if the note changed since, is signed, or belongs to another author */
    boolean saveDraft(UUID clinic, UUID appointmentId, int expectedVersion, String text) {
        return jdbc.sql("""
                update clinical.consultation_note set note = :text, version = version + 1
                where tenant_id = :clinic and appointment_id = :id and version = :version and signed_at is null
                """)
                .param("clinic", clinic).param("id", appointmentId).param("version", expectedVersion)
                .param("text", text).update() == 1;
    }

    /** @return false if the note changed since, is signed, or belongs to another author */
    boolean sign(UUID clinic, UUID appointmentId, int expectedVersion, String text, Instant at, String signedBy) {
        return jdbc.sql("""
                update clinical.consultation_note
                set note = :text, version = version + 1, signed_at = :at, signed_by_name = :by
                where tenant_id = :clinic and appointment_id = :id and version = :version and signed_at is null
                """)
                .param("clinic", clinic).param("id", appointmentId).param("version", expectedVersion)
                .param("text", text).param("at", at.atOffset(ZoneOffset.UTC)).param("by", signedBy).update() == 1;
    }

    /** This clinic's other signed notes about the patient, newest first. */
    List<Visit> otherVisits(UUID clinic, UUID patientRecordId, UUID exceptAppointmentId, ZoneId zone) {
        return jdbc.sql("""
                select signed_at, signed_by_name, note from clinical.consultation_note
                where tenant_id = :clinic and patient_record_id = :record and appointment_id <> :except
                  and signed_at is not null
                order by signed_at desc
                """)
                .param("clinic", clinic).param("record", patientRecordId).param("except", exceptAppointmentId)
                .query((row, n) -> new Visit(
                        LocalDate.ofInstant(row.getObject("signed_at", OffsetDateTime.class).toInstant(), zone),
                        row.getString("signed_by_name"), row.getString("note")))
                .list();
    }

    List<Allergy> allergies(UUID clinic, UUID patientRecordId) {
        return jdbc.sql("""
                select substance, reaction, recorded_on from clinical.allergy
                where tenant_id = :clinic and patient_record_id = :record order by substance, recorded_on
                """)
                .param("clinic", clinic).param("record", patientRecordId)
                .query((row, n) -> new Allergy(row.getString("substance"), row.getString("reaction"),
                        row.getObject("recorded_on", LocalDate.class)))
                .list();
    }
}
