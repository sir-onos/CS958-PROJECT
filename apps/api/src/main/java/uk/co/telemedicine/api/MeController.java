package uk.co.telemedicine.api;

import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import uk.co.telemedicine.api.identity.ClinicAccess;
import uk.co.telemedicine.api.identity.ClinicSession;
import uk.co.telemedicine.api.identity.PatientSession;
import uk.co.telemedicine.api.identity.Permission;
import uk.co.telemedicine.api.identity.SignedInSession;
import uk.co.telemedicine.api.patients.PatientAccess;
import uk.co.telemedicine.api.patients.PatientRecords;

/** Who is signed in. It draws on several modules, so it belongs to none of them. */
@RestController
class MeController {
    private final ClinicAccess clinicAccess;
    private final PatientAccess patientAccess;
    private final PatientRecords patientRecords;
    private final Clock clock;

    MeController(ClinicAccess clinicAccess, PatientAccess patientAccess, PatientRecords patientRecords, Clock clock) {
        this.clinicAccess = clinicAccess;
        this.patientAccess = patientAccess;
        this.patientRecords = patientRecords;
        this.clock = clock;
    }

    record Me(String displayName, LocalDate today, ZoneId timeZone, boolean isPatient, Staff staff) {
    }

    record Staff(String clinicName, List<String> permissions) {
    }

    @GetMapping("/api/v1/me")
    Me me(SignedInSession session) {
        return switch (session) {
            case ClinicSession staff -> staff(staff);
            case PatientSession patient -> patient(patient);
        };
    }

    private Me staff(ClinicSession session) {
        var context = clinicAccess.describe(session);
        var zone = context.clinic().timeZone();
        return new Me(context.displayName(), LocalDate.now(clock.withZone(zone)), zone, false,
                new Staff(context.clinic().name(), context.permissions().stream().map(Permission::code).sorted().toList()));
    }

    /** The person table holds no names, so the name comes from the record at their first clinic. */
    private Me patient(PatientSession session) {
        var clinics = patientAccess.clinicsOf(session);
        if (clinics.isEmpty()) {
            var zone = ZoneId.of("Europe/London");
            return new Me("", LocalDate.now(clock.withZone(zone)), zone, false, null);
        }
        return patientAccess.perform(session, clinics.getFirst(), "session.opened", patient -> {
            var zone = patient.clinic().timeZone();
            var name = patientRecords.contacts(patient.clinic().id(), List.of(patient.recordId())).get(patient.recordId()).name();
            return new Me(name, LocalDate.now(clock.withZone(zone)), zone, true, null);
        });
    }
}
