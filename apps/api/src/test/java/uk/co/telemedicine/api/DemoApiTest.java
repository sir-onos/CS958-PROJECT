package uk.co.telemedicine.api;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.JsonNode;
import uk.co.telemedicine.localdemo.DemoData;
import uk.co.telemedicine.localdemo.LocalDemoConfiguration;

/**
 * For tests that call the API over HTTP as the demo's people, with new clinics each time. Every reply is
 * checked against the contract.
 */
@SpringBootTest(properties = "demo.today=" + DemoApiTest.TODAY)
@AutoConfigureMockMvc
@Import(LocalDemoConfiguration.class)
abstract class DemoApiTest {
    static final String TODAY = "2027-01-07";
    static final String NOTE = "Dizzy in the mornings";

    @DynamicPropertySource
    static void databaseProperties(DynamicPropertyRegistry registry) {
        TestDatabase.register(registry);
        // More than one connection, so that requests really can race each other.
        registry.add("spring.datasource.hikari.maximum-pool-size", () -> 4);
    }

    @Autowired
    MockMvc mockMvc;

    @Autowired
    DemoData demo;

    @BeforeEach
    void newClinics() {
        demo.startAgain();
    }

    record Reply(int status, String text) {
        JsonNode json() {
            return Contract.JSON.readTree(text);
        }

        String code() {
            return status + " " + json().path("code").asString("");
        }

        UUID id() {
            return UUID.fromString(json().get("id").asString());
        }
    }

    Reply get(String who, String path) {
        return call(who, "GET", path, null, null);
    }

    Reply post(String who, String path, String body) {
        return call(who, "POST", path, body, UUID.randomUUID());
    }

    Reply call(String who, String method, String path, String body, UUID key) {
        try {
            var request = request(HttpMethod.valueOf(method), "/api/v1" + path).header("Authorization", "Bearer demo-" + who);
            if (key != null) {
                request.header("Idempotency-Key", key);
            }
            if (body != null) {
                request.contentType(MediaType.APPLICATION_JSON).content(body);
            }
            var response = mockMvc.perform(request).andReturn().getResponse();
            var text = response.getContentAsString();
            Contract.assertAllows(method, ("/api/v1" + path).split("\\?")[0], response.getStatus(), text);
            return new Reply(response.getStatus(), text);
        } catch (Exception failure) {
            throw new AssertionError(method + " " + path, failure);
        }
    }

    UUID slot(String clinician, String time) {
        return slot(clinician, TODAY, time);
    }

    UUID slot(String clinician, String day, String time) {
        return demo.id("slot %s %s %s".formatted(clinician, day, time));
    }

    static String booking(UUID slot) {
        return """
                {"slotId": "%s", "kind": "follow_up", "channel": "video", "privateNote": "%s"}
                """.formatted(slot, NOTE);
    }

    static String moveTo(UUID slot, int version) {
        return """
                {"slotId": "%s", "expectedVersion": %d}
                """.formatted(slot, version);
    }

    static String version(int version) {
        return "{\"expectedVersion\": " + version + "}";
    }

    static String note(String text, int version) {
        return Contract.JSON.writeValueAsString(Map.of("text", text, "expectedVersion", version));
    }

    /** Amara books Dr Shah at 10:20 today. */
    UUID bookWithShah() {
        var reply = post("amara", "/patient/appointments", booking(slot("shah", "10:20")));
        assertThat(reply.status()).isEqualTo(201);
        return reply.id();
    }

    List<String> audit(String person) {
        return TestDatabase.asSuperuser().queryForList("""
                select concat_ws(' ', action, outcome, refusal_reason) from audit.audit_event
                where actor_person_id = ? order by occurred_at, id
                """, String.class, demo.id("person " + person));
    }

    /** Sets something up that the API has no way to do yet. */
    void asMigrationOwnerIn(String clinic, String person, String sql, Object... args) {
        TestDatabase.asMigrationOwnerInClinic(demo.id(clinic), db -> {
            db.queryForList("select set_config('app.current_person_id', ?, true)", demo.id("person " + person).toString());
            assertThat(db.update(sql, args)).isPositive();
        });
    }

    /** Makes a member of Harbour Street's staff a patient there too, with an appointment. */
    UUID staffAppointment(String person, UUID slot) {
        var clinic = demo.id("harbour");
        var record = demo.id("test record");
        var link = demo.id("test link");
        var appointment = demo.id("test appointment");
        asMigrationOwnerIn("harbour", "admin", "insert into patients.patient_record "
                + "(id, tenant_id, full_name, date_of_birth, phone, clinic_number) "
                + "values (?, ?, 'Staff Patient', '1980-01-01', '020 7946 0107', 'HS-9')", record, clinic);
        asMigrationOwnerIn("harbour", "admin", "insert into patients.patient_link "
                + "(id, tenant_id, patient_record_id, person_id) values (?, ?, ?, ?)", link, clinic, record, demo.id("person " + person));
        asMigrationOwnerIn("harbour", "admin", "insert into scheduling.appointment (id, tenant_id, slot_id, patient_record_id, "
                + "patient_link_id, patient_person_id, kind, channel, booked_online, booked_at) "
                + "values (?, ?, ?, ?, ?, ?, 'routine', 'phone', false, now())",
                appointment, clinic, slot, record, link, demo.id("person " + person));
        return appointment;
    }
}
