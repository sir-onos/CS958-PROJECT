package uk.co.telemedicine.api.scheduling;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;
import java.util.function.BiConsumer;
import org.springframework.stereotype.Service;
import uk.co.telemedicine.api.audit.AuditLog;
import uk.co.telemedicine.api.identity.Clinic;
import uk.co.telemedicine.api.identity.ClinicAccess;
import uk.co.telemedicine.api.identity.ClinicDirectory;
import uk.co.telemedicine.api.identity.ClinicSession;
import uk.co.telemedicine.api.identity.Permission;
import uk.co.telemedicine.api.web.ProblemException;

/**
 * The clinic's day, and what reception can change in it. Nothing here is clinical.
 *
 * <p>Everything returned names a patient, so it all needs {@code patient.read} as well.
 */
@Service
class ClinicSchedule {
    private final ClinicAccess clinicAccess;
    private final ScheduleStore store;
    private final Appointments appointments;
    private final ClinicDirectory directory;
    private final AuditLog auditLog;
    private final Clock clock;

    ClinicSchedule(ClinicAccess clinicAccess, ScheduleStore store, Appointments appointments, ClinicDirectory directory,
            AuditLog auditLog, Clock clock) {
        this.clinicAccess = clinicAccess;
        this.store = store;
        this.appointments = appointments;
        this.directory = directory;
        this.auditLog = auditLog;
        this.clock = clock;
    }

    record Schedule(LocalDate date, ZoneId timeZone, List<ScheduleClinician> clinicians, List<ScheduleSlot> slots,
            List<ScheduledAppointment> appointments) {
    }

    record ScheduleClinician(UUID id, String name, String role) {
    }

    record ScheduleSlot(UUID id, UUID clinicianId, Instant startsAt, boolean free) {
    }

    Schedule day(ClinicSession session, LocalDate date) {
        return clinicAccess.perform(session, Permission.APPOINTMENT_READ, access -> {
            clinicAccess.alsoRequire(access, Permission.PATIENT_READ);
            var clinic = directory.clinic(session.clinicId());
            var now = clock.instant();
            return new Schedule(date, clinic.timeZone(),
                    store.clinicians(clinic.id(), directory.staffNames(clinic.id())).stream()
                            .map(c -> new ScheduleClinician(c.id(), c.name(), c.role())).toList(),
                    store.slotsBetween(clinic.id(), start(date, clinic), start(date.plusDays(1), clinic)).stream()
                            .map(s -> new ScheduleSlot(s.id(), s.clinicianId(), s.startsAt(), s.isFree(now))).toList(),
                    appointments.scheduled(clinic, on(date, clinic)));
        });
    }

    /** The signed-in clinician's own appointments. Empty for someone who does not see patients. */
    List<ScheduledAppointment> myDay(ClinicSession session, LocalDate date) {
        return clinicAccess.perform(session, Permission.APPOINTMENT_READ, access -> {
            clinicAccess.alsoRequire(access, Permission.PATIENT_READ);
            var clinic = directory.clinic(session.clinicId());
            return appointments.scheduled(clinic, on(date, clinic).stream()
                    .filter(a -> a.clinicianPersonId().equals(session.personId())).toList());
        });
    }

    ScheduledAppointment arrive(ClinicSession session, UUID id, int expectedVersion) {
        return change(session, id, expectedVersion, "appointment.arrived", (clinic, appointment) -> {
            if (appointment.status() != AppointmentStatus.BOOKED || !appointments.isToday(clinic, appointment)) {
                throw ProblemException.wrongState("Only a booked appointment today can be marked as arrived");
            }
            store.setStatus(clinic.id(), id, AppointmentStatus.ARRIVED);
        });
    }

    ScheduledAppointment move(ClinicSession session, UUID id, MoveRequest request) {
        return change(session, id, request.expectedVersion(), "appointment.moved", (clinic, appointment) -> {
            if (appointment.status() != AppointmentStatus.BOOKED) {
                throw ProblemException.wrongState("Only a booked appointment can be moved");
            }
            var slot = store.slot(clinic.id(), request.slotId()).orElseThrow(ProblemException::notFound);
            if (!slot.isFree(clock.instant())) {
                throw ProblemException.slotTaken();
            }
            store.move(clinic.id(), id, slot.id());
        });
    }

    ScheduledAppointment cancel(ClinicSession session, UUID id, int expectedVersion) {
        return change(session, id, expectedVersion, "appointment.cancelled", (clinic, appointment) -> {
            if (appointment.status() != AppointmentStatus.BOOKED && appointment.status() != AppointmentStatus.ARRIVED) {
                throw ProblemException.wrongState("This appointment can no longer be cancelled");
            }
            store.setStatus(clinic.id(), id, AppointmentStatus.CANCELLED);
        });
    }

    private ScheduledAppointment change(ClinicSession session, UUID id, int expectedVersion, String action,
            BiConsumer<Clinic, Appointment> change) {
        return clinicAccess.perform(session, Permission.APPOINTMENT_BOOK, access -> {
            clinicAccess.alsoRequire(access, Permission.PATIENT_READ);
            var clinic = directory.clinic(session.clinicId());
            var appointment = store.lockAppointment(clinic.id(), id).orElseThrow(ProblemException::notFound);
            Appointments.refuseOwn(access, appointment);
            Appointments.requireVersion(appointment, expectedVersion);
            change.accept(clinic, appointment);
            auditLog.recordSuccess(action, "appointment", id, access.allowedByPositions());
            return appointments.scheduled(clinic, List.of(store.appointment(clinic.id(), id).orElseThrow())).getFirst();
        });
    }

    private List<Appointment> on(LocalDate date, Clinic clinic) {
        return store.appointmentsBetween(clinic.id(), start(date, clinic), start(date.plusDays(1), clinic));
    }

    private static Instant start(LocalDate date, Clinic clinic) {
        return date.atStartOfDay(clinic.timeZone()).toInstant();
    }
}
