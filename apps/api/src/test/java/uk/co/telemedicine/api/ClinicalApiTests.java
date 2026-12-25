package uk.co.telemedicine.api;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.UUID;
import org.junit.jupiter.api.Test;

/** Clinical information is reached only by the clinician looking after the patient, and every look is logged. */
class ClinicalApiTests extends DemoApiTest {
    @Test
    void theClinicianSeesWhatThePatientWroteAndThisClinicsHistory() {
        var id = bookWithShah();

        var view = get("priya", "/appointments/" + id + "/clinical").json();

        assertThat(view.get("privateNote").asString()).isEqualTo(NOTE);
        assertThat(view.get("clinicNumber").asString()).isEqualTo("HS-20417");
        assertThat(view.get("allergies").get(0).get("substance").asString()).isEqualTo("Penicillin");
        assertThat(view.get("earlierVisits")).hasSize(2);
        assertThat(view.get("earlierVisits").get(0).get("on").asString()).isEqualTo("2026-12-03");
        assertThat(view.get("otherClinicRecordsShown").asBoolean()).isFalse();
        assertThat(view.get("note").isNull()).isTrue();
        assertThat(audit("shah")).containsExactly("clinical_record.viewed success");
    }

    @Test
    void aColleaguesPatientIsRefusedAndTheAttemptIsLogged() {
        var booked = post("amara", "/patient/appointments", booking(slot("adeyemi", "11:00"))).id();
        var elsewhere = UUID.fromString(get("amara", "/patient/appointments").json().get(1).get("id").asString());

        for (var id : new UUID[] {booked, elsewhere, UUID.randomUUID()}) {
            assertThat(get("priya", "/appointments/" + id + "/clinical").code()).isEqualTo("404 not_found");
            assertThat(post("priya", "/appointments/" + id + "/consultation/start", null).code()).isEqualTo("404 not_found");
        }

        assertThat(audit("shah")).hasSize(6).containsOnly("clinical_record.read refused not_in_their_care",
                "clinical_record.write refused not_in_their_care");
        assertThat(TestDatabase.asSuperuser().queryForObject("select count(*) from audit.audit_event "
                + "where resource_id = ? and outcome = 'refused'", Integer.class, booked)).as("names the record").isEqualTo(2);
    }

    @Test
    void careEndsWhenTheAppointmentIsMovedOrCancelled() {
        var id = bookWithShah();
        post("joanna", "/appointments/" + id + "/move", moveTo(slot("adeyemi", "11:00"), 1));
        assertThat(get("priya", "/appointments/" + id + "/clinical").code()).isEqualTo("404 not_found");

        post("joanna", "/appointments/" + id + "/move", moveTo(slot("shah", "11:00"), 2));
        assertThat(get("priya", "/appointments/" + id + "/clinical").status()).isEqualTo(200);

        post("joanna", "/appointments/" + id + "/cancel", version(3));
        assertThat(get("priya", "/appointments/" + id + "/clinical").code()).isEqualTo("404 not_found");
    }

    @Test
    void aClinicianCannotOpenTheirOwnRecord() {
        var id = staffAppointment("shah", slot("shah", "11:00"));

        assertThat(get("priya", "/appointments/" + id + "/clinical").code()).isEqualTo("404 not_found");
        assertThat(audit("shah")).containsExactly("clinical_record.read refused own_record");
    }

    @Test
    void receptionCannotReachAnythingClinical() {
        var path = "/appointments/" + bookWithShah();

        assertThat(get("joanna", path + "/clinical").code()).isEqualTo("403 not_allowed");
        assertThat(post("joanna", path + "/consultation/start", null).code()).isEqualTo("403 not_allowed");
        assertThat(call("joanna", "PUT", path + "/consultation/note", note("x", 1), null).code()).isEqualTo("403 not_allowed");
        assertThat(post("joanna", path + "/consultation/sign", note("x", 1)).code()).isEqualTo("403 not_allowed");
    }

    @Test
    void aSuspendedClinicianLosesClinicalAccessAtOnce() {
        var id = bookWithShah();
        asMigrationOwnerIn("harbour", "admin", "update identity.professional_registration set status = 'suspended' where person_id = ?",
                demo.id("person shah"));

        assertThat(get("priya", "/appointments/" + id + "/clinical").code()).isEqualTo("403 not_allowed");
        assertThat(get("priya", "/me").text()).contains("appointment.read").doesNotContain("clinical_record");
    }

    @Test
    void aNoteIsWrittenSignedAndThenFixed() {
        var id = bookWithShah();
        var path = "/appointments/" + id + "/consultation";
        assertThat(call("priya", "PUT", path + "/note", note("Early", 1), null).code()).as("not started").isEqualTo("409 wrong_state");

        assertThat(post("priya", path + "/start", null).json().get("appointment").get("status").asString()).isEqualTo("in_consultation");
        assertThat(post("priya", path + "/start", null).json().get("note").get("version").asInt()).as("a second click").isEqualTo(1);
        assertThat(call("priya", "PUT", path + "/note", note("Reviewed.", 1), null).json().get("note").get("version").asInt()).isEqualTo(2);
        assertThat(call("priya", "PUT", path + "/note", note("Old window", 1), null).code()).isEqualTo("409 changed_elsewhere");
        assertThat(post("priya", path + "/sign", note(" \n ", 2)).code()).isEqualTo("400 invalid_request");

        var signed = post("priya", path + "/sign", note("Reviewed. Café ✓", 2)).json();

        assertThat(signed.get("note").get("text").asString()).isEqualTo("Reviewed. Café ✓");
        assertThat(signed.get("note").get("signedBy").asString()).isEqualTo("Dr Priya Shah");
        assertThat(signed.get("note").get("signedAt").asString()).isEqualTo("2027-01-07T10:08:00Z");
        assertThat(signed.get("appointment").get("status").asString()).isEqualTo("seen");
        assertThat(call("priya", "PUT", path + "/note", note("Changed", 3), null).code()).isEqualTo("409 wrong_state");
        assertThat(post("priya", path + "/sign", note("Changed", 3)).code()).isEqualTo("409 wrong_state");
        assertThat(post("priya", path + "/start", null).code()).isEqualTo("409 wrong_state");
        assertThat(audit("shah")).containsExactly("consultation.started success", "clinical_record.viewed success",
                "consultation.note_saved success", "consultation.note_signed success");
        assertThat(get("amara", "/patient/appointments").text()).doesNotContain(id.toString());
    }

    @Test
    void aConsultationStartsOnlyOnTheDay() {
        var tomorrow = post("amara", "/patient/appointments", booking(slot("shah", "2027-01-08", "09:20")));

        assertThat(post("priya", "/appointments/" + tomorrow.id() + "/consultation/start", null).code()).isEqualTo("409 wrong_state");
    }

    @Test
    void theDatabaseItselfProtectsASignedNoteAndItsAuthor() {
        var id = bookWithShah();
        var path = "/appointments/" + id + "/consultation";
        post("priya", path + "/start", null);
        var harbour = demo.id("harbour");
        var change = "update clinical.consultation_note set note = 'Changed' where appointment_id = ?";

        assertThat(TestDatabase.update(harbour, demo.id("person adeyemi"), change, id)).as("a colleague").isZero();
        post("priya", path + "/sign", note("Reviewed.", 1));
        assertThat(TestDatabase.update(harbour, demo.id("person shah"), change, id)).as("signed").isZero();
        TestDatabase.assertRefused(harbour, demo.id("person shah"), "delete from clinical.consultation_note")
                .hasMessageContaining("permission denied");
    }

    @Test
    void videoSaysItIsNotReadyYet() {
        var id = bookWithShah();

        assertThat(get("amara", "/appointments/" + id + "/call").code()).isEqualTo("503 unavailable");
        assertThat(post("priya", "/appointments/" + id + "/call/open", null).code()).isEqualTo("503 unavailable");
    }
}
