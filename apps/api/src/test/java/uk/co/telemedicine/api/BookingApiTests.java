package uk.co.telemedicine.api;

import static org.assertj.core.api.Assertions.assertThat;
import static uk.co.telemedicine.api.TestDatabase.*;

import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

/** A patient books, reception runs the day, and neither can reach what is not theirs. */
class BookingApiTests extends DemoApiTest {
    @Test
    void aPatientBooksAndReceptionSeesItWithoutTheDescription() {
        var id = bookWithShah();

        var mine = get("amara", "/patient/appointments").json();
        assertThat(texts(mine, "clinicName")).containsExactly("Harbour Street Clinic", "Riverside Physio");
        assertThat(mine.get(0).get("canMove").asBoolean()).isTrue();
        assertThat(mine.get(1).get("canMove").asBoolean()).as("Riverside takes no online bookings").isFalse();

        var schedule = get("joanna", "/schedule?date=" + TODAY);
        assertThat(schedule.text()).contains(id.toString(), "Amara Okafor").doesNotContain(NOTE);
        assertThat(schedule.json().get("appointments")).hasSize(16);
        assertThat(get("priya", "/clinician/appointments?date=" + TODAY).text()).contains(id.toString()).doesNotContain(NOTE);
        assertThat(audit("amara")).containsExactly("appointment.booked success");
    }

    @Test
    void availabilityShowsOnlyFreeFutureTimesWithCliniciansWhoTakeOnlineBookings() {
        var before = get("amara", "/patient/clinics/" + demo.id("harbour") + "/availability").json();

        assertThat(texts(before.get("days"), "date"))
                .containsExactly("2027-01-07", "2027-01-08", "2027-01-11", "2027-01-12", "2027-01-13");
        var clinicians = before.get("days").get(0).get("clinicians");
        assertThat(texts(clinicians, "name")).containsExactly("Dr Priya Shah", "Dr Tom Adeyemi");
        var shah = clinicians.get(0);
        assertThat(shah.get("lastSeenOn").asString()).isEqualTo("2026-12-03");
        assertThat(texts(shah.get("slots"), "startsAt"))
                .containsExactly("2027-01-07T10:20:00Z", "2027-01-07T11:00:00Z", "2027-01-07T11:40:00Z");

        bookWithShah();

        assertThat(get("ben", "/patient/clinics/" + demo.id("harbour") + "/availability").text())
                .doesNotContain(slot("shah", "10:20").toString());
        assertThat(get("amara", "/patient/clinics/" + demo.id("riverside") + "/availability").json().get("days")).isEmpty();
    }

    @Test
    void aPatientCannotReachAClinicTheyDoNotBelongTo() {
        assertThat(get("ben", "/patient/clinics/" + demo.id("riverside") + "/availability").code()).isEqualTo("404 not_found");
        assertThat(get("ben", "/patient/clinics/" + UUID.randomUUID() + "/availability").code()).isEqualTo("404 not_found");
        assertThat(audit("ben")).containsOnly("availability.read refused not_a_patient_here").hasSize(2);
    }

    @Test
    void onlyOneOfTwoPeopleBookingAtOnceGetsTheTime() throws Exception {
        var body = booking(slot("shah", "10:20"));

        var replies = atOnce(() -> post("amara", "/patient/appointments", body), () -> post("ben", "/patient/appointments", body));

        assertThat(replies).extracting(Reply::code).containsExactlyInAnyOrder("201 ", "409 slot_taken");
    }

    @Test
    void retryingWithTheSameKeyBooksOnceEvenAtTheSameMoment() throws Exception {
        var key = UUID.randomUUID();
        var body = booking(slot("shah", "10:20"));
        Callable<Reply> book = () -> call("amara", "POST", "/patient/appointments", body, key);

        var replies = atOnce(book, book);

        assertThat(replies).extracting(Reply::status).containsOnly(201);
        assertThat(replies.get(0).id()).isEqualTo(replies.get(1).id());
        assertThat(audit("amara")).containsExactly("appointment.booked success");
        assertThat(call("amara", "POST", "/patient/appointments", booking(slot("shah", "11:00")), key).code())
                .as("the key belongs to a different booking").isEqualTo("400 invalid_request");
        assertThat(call("amara", "POST", "/patient/appointments", body.replace(NOTE, "Something else"), key).code())
                .isEqualTo("400 invalid_request");
        assertThat(call("ben", "POST", "/patient/appointments", booking(slot("shah", "11:00")), key).status())
                .as("keys belong to one person").isEqualTo(201);
    }

    @Test
    void timesThatCannotBeBookedAreRefused() {
        assertThat(post("amara", "/patient/appointments", booking(slot("shah", "09:40"))).code()).as("past").isEqualTo("409 slot_taken");
        assertThat(post("amara", "/patient/appointments", booking(slot("shah", "10:40"))).code()).as("taken").isEqualTo("409 slot_taken");
        assertThat(post("amara", "/patient/appointments", booking(slot("ward", "11:20"))).code())
                .as("not open to online booking").isEqualTo("404 not_found");
        assertThat(post("amara", "/patient/appointments", booking(UUID.randomUUID())).code()).isEqualTo("404 not_found");
    }

    @Test
    void aPatientMovesOnlyTheirOwnAppointment() {
        var id = bookWithShah();

        assertThat(post("ben", "/patient/appointments/" + id + "/move", moveTo(slot("shah", "11:00"), 1)).code()).isEqualTo("404 not_found");
        assertThat(audit("ben")).containsExactly("appointment.move refused not_their_own");
        assertThat(post("amara", "/patient/appointments/" + id + "/move", moveTo(slot("ward", "11:20"), 1)).code()).isEqualTo("404 not_found");
        assertThat(post("amara", "/patient/appointments/" + id + "/move", moveTo(slot("shah", "10:40"), 1)).code()).isEqualTo("409 slot_taken");

        var moved = post("amara", "/patient/appointments/" + id + "/move", moveTo(slot("adeyemi", "11:00"), 1));

        assertThat(moved.json().get("clinicianName").asString()).isEqualTo("Dr Tom Adeyemi");
        assertThat(moved.json().get("version").asInt()).isEqualTo(2);
        assertThat(post("amara", "/patient/appointments/" + id + "/move", moveTo(slot("shah", "11:00"), 1)).code())
                .isEqualTo("409 changed_elsewhere");
        assertThat(post("ben", "/patient/appointments", booking(slot("shah", "10:20"))).status()).as("the old time is free").isEqualTo(201);
    }

    @Test
    void receptionMarksArrivalMovesAndCancels() {
        var id = bookWithShah();
        var path = "/appointments/" + id;

        assertThat(post("joanna", path + "/move", moveTo(slot("ward", "2027-01-08", "11:40"), 1)).status()).isEqualTo(200);
        assertThat(post("joanna", path + "/arrive", version(2)).code()).as("it is tomorrow now").isEqualTo("409 wrong_state");
        assertThat(post("joanna", path + "/move", moveTo(slot("shah", "11:00"), 2)).status()).isEqualTo(200);
        assertThat(post("joanna", path + "/arrive", version(1)).code()).isEqualTo("409 changed_elsewhere");
        assertThat(post("joanna", path + "/arrive", version(3)).json().get("status").asString()).isEqualTo("arrived");
        assertThat(post("joanna", path + "/move", moveTo(slot("shah", "11:40"), 4)).code()).isEqualTo("409 wrong_state");
        assertThat(post("joanna", path + "/cancel", version(4)).json().get("status").asString()).isEqualTo("cancelled");

        assertThat(get("joanna", "/schedule?date=" + TODAY).text()).doesNotContain(id.toString());
        assertThat(post("ben", "/patient/appointments", booking(slot("shah", "11:00"))).status()).isEqualTo(201);
        assertThat(audit("joanna")).containsExactly("appointment.moved success", "appointment.moved success",
                "appointment.arrived success", "appointment.cancelled success");
    }

    @Test
    void anotherClinicsAppointmentLooksAsIfItDoesNotExist() {
        var elsewhere = get("amara", "/patient/appointments").json().get(0).get("id").asString();

        assertThat(post("joanna", "/appointments/" + elsewhere + "/cancel", version(1)).code()).isEqualTo("404 not_found");
        assertThat(post("joanna", "/appointments/" + UUID.randomUUID() + "/cancel", version(1)).code()).isEqualTo("404 not_found");
    }

    @Test
    void staffCannotChangeTheirOwnAppointmentThroughWork() {
        var id = staffAppointment("joanna", slot("shah", "11:00"));

        assertThat(post("joanna", "/appointments/" + id + "/cancel", version(1)).code()).isEqualTo("404 not_found");
        assertThat(audit("joanna")).containsExactly("appointment.book refused own_record");
    }

    @Test
    void aScheduleNeedsTheRightToSeePatientNames() {
        asMigrationOwnerIn("harbour", "admin", "delete from identity.position_permission_set where position_id = ?",
                demo.id("harbour position Receptionist"));
        asMigrationOwnerIn("harbour", "admin", "insert into identity.position_permission_set values (?, ?, 'schedule_management')",
                demo.id("harbour"), demo.id("harbour position Receptionist"));

        assertThat(get("joanna", "/schedule?date=" + TODAY).code()).isEqualTo("403 not_allowed");
    }

    @Test
    void aLockedClinicStopsAndThePatientsOtherClinicCarriesOn() {
        bookWithShah();
        asMigrationOwner().update("update identity.organisation set status = 'locked' where id = ?", demo.id("harbour"));

        assertThat(texts(get("amara", "/patient/appointments").json(), "clinicName")).containsExactly("Riverside Physio");
        assertThat(post("amara", "/patient/appointments", booking(slot("shah", "11:00"))).code()).isEqualTo("404 not_found");
        assertThat(get("joanna", "/schedule?date=" + TODAY).code()).isEqualTo("403 not_allowed");
        assertThat(get("joanna", "/me").code()).isEqualTo("403 not_allowed");
    }

    @Test
    void endingThePatientLinkEndsTheirAccess() {
        asMigrationOwnerIn("riverside", "admin", "update patients.patient_link set unlinked_at = now() where tenant_id = ?",
                demo.id("riverside"));

        assertThat(get("amara", "/patient/appointments").json()).isEmpty();
        assertThat(get("amara", "/patient/clinics").json()).hasSize(1);
    }

    @Test
    void eachPersonIsToldWhoTheyAre() {
        var amara = get("amara", "/me").json();
        assertThat(amara.get("displayName").asString()).isEqualTo("Amara Okafor");
        assertThat(amara.get("isPatient").asBoolean()).isTrue();
        assertThat(amara.get("staff").isNull()).isTrue();
        assertThat(amara.get("today").asString()).isEqualTo(TODAY);
        assertThat(texts(get("joanna", "/me").json().get("staff").get("permissions")))
                .containsExactly("appointment.book", "appointment.read", "patient.read", "patient.register");
        assertThat(texts(get("priya", "/me").json().get("staff").get("permissions")))
                .containsExactly("appointment.read", "clinical_record.read", "clinical_record.write", "patient.read");
    }

    @Test
    void patientsAndStaffAreKeptToTheirOwnSide() {
        for (var path : List.of("/schedule?date=" + TODAY, "/clinician/appointments?date=" + TODAY,
                "/appointments/" + UUID.randomUUID() + "/clinical")) {
            assertThat(get("amara", path).code()).as(path).isEqualTo("403 not_allowed");
        }
        for (var path : List.of("/patient/clinics", "/patient/appointments")) {
            assertThat(get("priya", path).code()).as(path).isEqualTo("403 not_allowed");
        }
        assertThat(get("nobody", "/me").code()).isEqualTo("401 not_signed_in");
    }

    @Test
    void requestsThatBreakTheContractAreRefused() {
        var slot = slot("shah", "10:20");
        for (var body : List.of("", "not json", "{}", "[]", booking(slot).replace("follow_up", "cancer"),
                booking(slot).replace("\"kind\"", "\"extra\": 1, \"kind\""), booking(slot).replace(slot.toString(), "1"),
                booking(slot).replace(NOTE, "x".repeat(501)), booking(slot).replace(NOTE, ""))) {
            assertThat(post("amara", "/patient/appointments", body).code()).as(body).isEqualTo("400 invalid_request");
        }
        assertThat(call("amara", "POST", "/patient/appointments", booking(slot), null).code()).as("no key").isEqualTo("400 invalid_request");
        assertThat(get("joanna", "/schedule").code()).isEqualTo("400 invalid_request");
        assertThat(get("joanna", "/schedule?date=tomorrow").code()).isEqualTo("400 invalid_request");
        assertThat(post("joanna", "/appointments/not-an-id/arrive", version(1)).code()).isEqualTo("400 invalid_request");
        assertThat(post("joanna", "/appointments/" + UUID.randomUUID() + "/arrive", version(0)).code()).isEqualTo("400 invalid_request");
    }

    @Test
    void summerTimeIsAllowedFor() {
        // Just after midnight at the clinic in July is still the day before in UTC.
        asMigrationOwnerIn("harbour", "admin", "insert into scheduling.slot (tenant_id, clinician_id, starts_at) values "
                + "(?, ?, '2027-07-07T00:10+01'), (?, ?, '2027-07-07T23:50+01'), (?, ?, '2027-07-08T00:10+01')",
                demo.id("harbour"), demo.id("clinician shah"), demo.id("harbour"), demo.id("clinician shah"),
                demo.id("harbour"), demo.id("clinician shah"));

        assertThat(texts(get("joanna", "/schedule?date=2027-07-07").json().get("slots"), "startsAt"))
                .containsExactly("2027-07-06T23:10:00Z", "2027-07-07T22:50:00Z");
    }

    private static List<Reply> atOnce(Callable<Reply> first, Callable<Reply> second) throws Exception {
        try (var threads = Executors.newFixedThreadPool(2)) {
            return threads.invokeAll(List.of(first, second)).stream().map(Future::resultNow).toList();
        }
    }

    private static List<String> texts(JsonNode array, String field) {
        return array.valueStream().map(item -> item.get(field).asString()).toList();
    }

    private static List<String> texts(JsonNode array) {
        return array.valueStream().map(JsonNode::asString).toList();
    }
}
