package uk.co.telemedicine.api.identity;

import java.time.ZoneId;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/** Names of clinics and their staff, for other modules to show. */
@Component
public class ClinicDirectory {
    private final JdbcClient jdbc;

    ClinicDirectory(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public Clinic clinic(UUID clinicId) {
        return jdbc.sql("select id, name, phone, time_zone, status from identity.organisation where id = ?")
                .param(clinicId)
                .query((row, n) -> new Clinic(row.getObject("id", UUID.class), row.getString("name"),
                        row.getString("phone"), ZoneId.of(row.getString("time_zone")),
                        row.getString("status").equals("active")))
                .single();
    }

    /** Names by membership, including people who have left. Empty unless the transaction is in this clinic. */
    public Map<UUID, String> staffNames(UUID clinicId) {
        return jdbc.sql("select id, display_name from identity.membership where tenant_id = ?")
                .param(clinicId)
                .query((row, n) -> Map.entry(row.getObject("id", UUID.class), row.getString("display_name")))
                .list().stream().collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue));
    }

    /** The name this person works under at the clinic they are in now. */
    public String currentStaffName(ClinicSession session) {
        return jdbc.sql("""
                select display_name from identity.membership
                where tenant_id = ? and person_id = ? and starts_at <= now() and (ends_at is null or ends_at > now())
                order by starts_at desc limit 1
                """)
                .param(session.clinicId()).param(session.personId()).query(String.class).single();
    }
}
