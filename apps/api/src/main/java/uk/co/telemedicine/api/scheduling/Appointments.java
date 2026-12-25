package uk.co.telemedicine.api.scheduling;

import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Service;
import uk.co.telemedicine.api.identity.AccessRefusedException;
import uk.co.telemedicine.api.identity.AccessRefusedException.Reason;
import uk.co.telemedicine.api.identity.Clinic;
import uk.co.telemedicine.api.identity.ClinicDirectory;
import uk.co.telemedicine.api.identity.GrantedAccess;
import uk.co.telemedicine.api.identity.Permission;
import uk.co.telemedicine.api.patients.PatientRecords;
import uk.co.telemedicine.api.web.ProblemException;

/**
 * Appointments, for the Clinical module. Every method works only on an appointment in the clinician's
 * own care, and must run inside {@code ClinicAccess.perform}.
 */
@Service
public class Appointments {
    private final ScheduleStore store;
    private final PatientRecords patientRecords;
    private final ClinicDirectory directory;
    private final Clock clock;

    Appointments(ScheduleStore store, PatientRecords patientRecords, ClinicDirectory directory, Clock clock) {
        this.store = store;
        this.patientRecords = patientRecords;
        this.directory = directory;
        this.clock = clock;
    }

    /**
     * Proof that this clinician may open this patient's record, for this appointment.
     *
     * @param reason the patient's own description, or null. Clinical.
     */
    public record InCare(ScheduledAppointment appointment, UUID patientRecordId, String reason) {
    }

    /**
     * The patient check in ADR-002, 3.5. A patient is in a clinician's care when they have an
     * appointment with that clinician that is not cancelled. This is the only place that decides it.
     *
     * @throws AccessRefusedException if not, or if the record is the clinician's own. Both look like
     *     "not found" to the client and are logged.
     */
    public InCare inCare(GrantedAccess access, UUID appointmentId) {
        return view(access, check(access, appointmentId, store.appointment(clinicId(access), appointmentId)));
    }

    /** The same check, and other changes to this appointment and its note wait until this one is saved. */
    public InCare lockInCare(GrantedAccess access, UUID appointmentId) {
        return view(access, lockAndCheck(access, appointmentId));
    }

    /** Starts the consultation, on the day of the appointment only. */
    public InCare start(GrantedAccess access, UUID appointmentId) {
        var appointment = lockAndCheck(access, appointmentId);
        if (appointment.status() == AppointmentStatus.SEEN || !isToday(directory.clinic(clinicId(access)), appointment)) {
            throw ProblemException.wrongState("This consultation cannot start now");
        }
        return setStatus(access, appointmentId, AppointmentStatus.IN_CONSULTATION);
    }

    public InCare finish(GrantedAccess access, UUID appointmentId) {
        lockAndCheck(access, appointmentId);
        return setStatus(access, appointmentId, AppointmentStatus.SEEN);
    }

    private InCare setStatus(GrantedAccess access, UUID appointmentId, AppointmentStatus status) {
        store.setStatus(clinicId(access), appointmentId, status);
        return view(access, store.appointment(clinicId(access), appointmentId).orElseThrow());
    }

    private Appointment lockAndCheck(GrantedAccess access, UUID appointmentId) {
        return check(access, appointmentId, store.lockAppointment(clinicId(access), appointmentId));
    }

    private Appointment check(GrantedAccess access, UUID appointmentId, Optional<Appointment> found) {
        if (!access.permission().equals(Permission.CLINICAL_RECORD_READ)
                && !access.permission().equals(Permission.CLINICAL_RECORD_WRITE)) {
            throw new IllegalStateException("Opening a patient's record needs a clinical permission");
        }
        var me = access.session().personId();
        // An appointment at another clinic is not found here, and is refused in the same way.
        var appointment = found
                .filter(a -> a.status() != AppointmentStatus.CANCELLED && a.clinicianPersonId().equals(me))
                .orElseThrow(() -> new AccessRefusedException(Reason.NOT_IN_THEIR_CARE, "appointment", appointmentId));
        refuseOwn(access, appointment);
        return appointment;
    }

    /** Nobody uses their staff access on their own patient data (ADR-002, 2.4 and 3.6). */
    static void refuseOwn(GrantedAccess access, Appointment appointment) {
        if (access.session().personId().equals(appointment.patientPersonId())) {
            throw new AccessRefusedException(Reason.OWN_RECORD, "appointment", appointment.id());
        }
    }

    static void requireVersion(Appointment appointment, int expected) {
        if (appointment.version() != expected) {
            throw ProblemException.changedElsewhere();
        }
    }

    private InCare view(GrantedAccess access, Appointment appointment) {
        return new InCare(scheduled(directory.clinic(clinicId(access)), List.of(appointment)).getFirst(),
                appointment.patientRecordId(), store.reason(clinicId(access), appointment.id()).orElse(null));
    }

    List<ScheduledAppointment> scheduled(Clinic clinic, List<Appointment> appointments) {
        var contacts = patientRecords.contacts(clinic.id(), appointments.stream().map(Appointment::patientRecordId).toList());
        return appointments.stream().map(a -> new ScheduledAppointment(a.id(), a.version(), a.slotId(), a.clinicianId(),
                a.startsAt(), a.status(), a.kind(), a.channel(), a.bookedOnline(),
                LocalDate.ofInstant(a.bookedAt(), clinic.timeZone()), contacts.get(a.patientRecordId()))).toList();
    }

    boolean isToday(Clinic clinic, Appointment appointment) {
        return LocalDate.ofInstant(appointment.startsAt(), clinic.timeZone())
                .equals(LocalDate.now(clock.withZone(clinic.timeZone())));
    }

    private static UUID clinicId(GrantedAccess access) {
        return access.session().clinicId();
    }
}
