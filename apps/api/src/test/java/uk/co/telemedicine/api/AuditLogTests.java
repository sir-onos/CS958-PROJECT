package uk.co.telemedicine.api;

import static org.assertj.core.api.Assertions.assertThat;
import static uk.co.telemedicine.api.TestDatabase.*;

import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class AuditLogTests {
    private static final String RECORD = "insert into audit.audit_event "
            + "(tenant_id, actor_person_id, action, outcome) values (?, ?, ?, ?)";

    @Test
    void theApplicationCanAddAnEntry() {
        var clinic = newClinic();
        var person = newPerson();

        assertThat(update(clinic, person, RECORD, clinic, person, "staff.position_assigned", "success")).isOne();

        assertThat(asSuperuser().queryForMap("select actor_person_id, occurred_at > now() - interval '1 minute' as recent "
                + "from audit.audit_event where tenant_id = ?", clinic))
                .containsEntry("actor_person_id", person).containsEntry("recent", true);
    }

    @Test
    void theApplicationCannotReadChangeOrDeleteEntries() {
        for (var sql : List.of(
                "select * from audit.audit_event",
                "update audit.audit_event set outcome = 'success'",
                "delete from audit.audit_event",
                "truncate audit.audit_event")) {
            assertRefused(null, null, sql).as(sql).hasMessageContaining("permission denied");
        }
    }

    @Test
    void theApplicationCannotChooseTheTime() {
        assertRefused(null, null, "insert into audit.audit_event (action, outcome, occurred_at) "
                + "values ('sign_in.password', 'failed', '2020-01-01')").hasMessageContaining("permission denied");
    }

    @Test
    void anEntryMustNameTheCurrentClinicAndPerson() {
        var clinic = newClinic();
        var person = newPerson();

        assertRefused(clinic, person, RECORD, newClinic(), person, "staff.viewed", "success")
                .hasMessageContaining("row-level security");
        assertRefused(clinic, person, RECORD, clinic, newPerson(), "staff.viewed", "success")
                .hasMessageContaining("row-level security");
        assertRefused(clinic, person, RECORD, null, person, "staff.viewed", "success")
                .as("hiding an entry from the clinic").hasMessageContaining("row-level security");
    }

    @Test
    void anEventBeforeSignInHasNoClinicOrPerson() {
        assertThat(update(null, null, RECORD, (UUID) null, null, "sign_in.password", "failed")).isOne();
    }
}
