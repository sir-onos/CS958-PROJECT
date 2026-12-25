package uk.co.telemedicine.api.patients;

import java.time.LocalDate;
import java.util.Collection;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/** Patients' non-clinical details at one clinic. The caller must already have checked access. */
@Component
public class PatientRecords {
    private final JdbcClient jdbc;

    PatientRecords(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public Map<UUID, PatientContact> contacts(UUID clinicId, Collection<UUID> recordIds) {
        return jdbc.sql("""
                select id, full_name, date_of_birth, phone from patients.patient_record
                where tenant_id = ? and id = any (?)
                """)
                .param(clinicId).param(recordIds.toArray(UUID[]::new))
                .query((row, n) -> Map.entry(row.getObject("id", UUID.class), new PatientContact(
                        row.getString("full_name"), row.getObject("date_of_birth", LocalDate.class), row.getString("phone"))))
                .list().stream().collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue));
    }

    public String clinicNumber(UUID clinicId, UUID recordId) {
        return jdbc.sql("select clinic_number from patients.patient_record where tenant_id = ? and id = ?")
                .param(clinicId).param(recordId).query(String.class).single();
    }
}
