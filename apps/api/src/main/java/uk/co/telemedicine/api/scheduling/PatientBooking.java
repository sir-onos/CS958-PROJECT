package uk.co.telemedicine.api.scheduling;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Service;
import uk.co.telemedicine.api.audit.AuditLog;
import uk.co.telemedicine.api.identity.AccessRefusedException;
import uk.co.telemedicine.api.identity.AccessRefusedException.Reason;
import uk.co.telemedicine.api.identity.ClinicDirectory;
import uk.co.telemedicine.api.identity.PatientSession;
import uk.co.telemedicine.api.patients.PatientAccess;
import uk.co.telemedicine.api.patients.PatientInClinic;
import uk.co.telemedicine.api.web.ProblemException;

/** What a patient can do for themselves: see free times, book, list their appointments and move one. */
@Service
class PatientBooking {
    private static final int DAYS_SHOWN = 5;

    private final PatientAccess patientAccess;
    private final ScheduleStore store;
    private final ClinicDirectory directory;
    private final AuditLog auditLog;
    private final Clock clock;

    PatientBooking(PatientAccess patientAccess, ScheduleStore store, ClinicDirectory directory, AuditLog auditLog, Clock clock) {
        this.patientAccess = patientAccess;
        this.store = store;
        this.directory = directory;
        this.auditLog = auditLog;
        this.clock = clock;
    }

    record PatientClinic(UUID id, String name, String phone, boolean onlineBooking) {
    }

    record Availability(ZoneId timeZone, int slotMinutes, List<Day> days) {
    }

    record Day(LocalDate date, List<ClinicianTimes> clinicians) {
    }

    record ClinicianTimes(UUID clinicianId, String name, String role, LocalDate lastSeenOn, List<FreeSlot> slots) {
    }

    record FreeSlot(UUID id, Instant startsAt) {
    }

    record PatientAppointment(UUID id, int version, UUID clinicId, String clinicName, ZoneId timeZone, String clinicianName,
            String clinicianRole, Instant startsAt, AppointmentKind kind, Channel channel, boolean canMove) {
    }

    List<PatientClinic> clinics(PatientSession session) {
        return patientAccess.clinicsOf(session).stream()
                .map(id -> patientAccess.perform(session, id, "clinic.list", patient -> new PatientClinic(
                        id, patient.clinic().name(), patient.clinic().phone(), store.takesOnlineBookings(id))))
                .toList();
    }

    Availability availability(PatientSession session, UUID clinicId) {
        return patientAccess.perform(session, clinicId, "availability.read", patient -> {
            var zone = patient.clinic().timeZone();
            var days = store.takesOnlineBookings(clinicId) ? freeDays(patient) : List.<Day>of();
            return new Availability(zone, store.slotMinutes(clinicId), days);
        });
    }

    private List<Day> freeDays(PatientInClinic patient) {
        var clinic = patient.clinic();
        var zone = clinic.timeZone();
        var now = clock.instant();
        var dates = store.nextOnlineDays(clinic.id(), zone, startOfToday(zone), DAYS_SHOWN);
        if (dates.isEmpty()) {
            return List.of();
        }
        var free = store.slotsBetween(clinic.id(), now, dates.getLast().plusDays(1).atStartOfDay(zone).toInstant())
                .stream().filter(s -> s.online() && s.isFree(now)).toList();
        var clinicians = store.clinicians(clinic.id(), directory.staffNames(clinic.id())).stream().filter(Clinician::online).toList();
        var lastSeen = store.lastSeen(clinic.id(), patient.recordId());
        return dates.stream().map(date -> new Day(date, clinicians.stream().map(c -> new ClinicianTimes(
                c.id(), c.name(), c.role(),
                Optional.ofNullable(lastSeen.get(c.id())).map(at -> LocalDate.ofInstant(at, zone)).orElse(null),
                free.stream()
                        .filter(s -> s.clinicianId().equals(c.id()) && LocalDate.ofInstant(s.startsAt(), zone).equals(date))
                        .map(s -> new FreeSlot(s.id(), s.startsAt())).toList())).toList())).toList();
    }

    /** Soonest first, from every clinic. Each clinic is opened in its own transaction. */
    List<PatientAppointment> appointments(PatientSession session) {
        var active = patientAccess.clinicsOf(session);
        return patientAccess.acrossClinics(session, "appointment.list",
                        () -> store.clinicsWithOpenAppointments(session.personId())).stream()
                .filter(active::contains)
                .flatMap(clinicId -> patientAccess.perform(session, clinicId, "appointment.list", patient -> store
                        .upcomingFor(clinicId, session.personId(), startOfToday(patient.clinic().timeZone())).stream()
                        .map(a -> view(patient, a)).toList()).stream())
                .sorted(Comparator.comparing(PatientAppointment::startsAt))
                .toList();
    }

    /** The request names a time and not a clinic, so look for it in each of the patient's own clinics. */
    PatientAppointment book(PatientSession session, UUID idempotencyKey, BookingRequest request) {
        for (var clinicId : patientAccess.clinicsOf(session)) {
            var booked = patientAccess.perform(session, clinicId, "appointment.book",
                    patient -> bookHere(patient, idempotencyKey, request));
            if (booked.isPresent()) {
                return booked.get();
            }
        }
        throw ProblemException.notFound();
    }

    private Optional<PatientAppointment> bookHere(PatientInClinic patient, UUID key, BookingRequest request) {
        var clinicId = patient.clinic().id();
        var earlier = store.lockAttempt(clinicId, patient.personId(), key);
        if (earlier.isPresent()) {
            return Optional.of(repeat(patient, earlier.get(), request));
        }
        var slot = store.slot(clinicId, request.slotId()).filter(Slot::online);
        if (slot.isEmpty()) {
            return Optional.empty();
        }
        if (!slot.get().isFree(clock.instant())) {
            throw ProblemException.slotTaken();
        }
        var id = store.book(patient, request, clock.instant());
        if (request.reason() != null) {
            store.saveReason(clinicId, id, request.reason());
        }
        store.saveAttempt(clinicId, patient.personId(), key, request, id);
        auditLog.recordSuccess("appointment.booked", "appointment", id, List.of());
        return Optional.of(view(patient, store.appointment(clinicId, id).orElseThrow()));
    }

    private PatientAppointment repeat(PatientInClinic patient, ScheduleStore.Attempt earlier, BookingRequest request) {
        var clinicId = patient.clinic().id();
        var same = earlier.slotId().equals(request.slotId())
                && earlier.kind().equals(request.kind().code())
                && earlier.channel().equals(request.channel().code())
                && Objects.equals(store.reason(clinicId, earlier.appointmentId()).orElse(null), request.reason());
        if (!same) {
            throw ProblemException.invalidRequest("This key was used for a different booking");
        }
        return view(patient, store.appointment(clinicId, earlier.appointmentId()).orElseThrow());
    }

    PatientAppointment move(PatientSession session, UUID appointmentId, MoveRequest request) {
        var clinicId = patientAccess.acrossClinics(session, "appointment.move", () -> store
                .clinicOfOwnAppointment(session.personId(), appointmentId).orElseThrow(() -> notTheirs(appointmentId)));
        return patientAccess.perform(session, clinicId, "appointment.move", patient -> {
            // Inside a clinic, row-level security no longer limits the patient to their own rows.
            var appointment = store.lockAppointment(clinicId, appointmentId)
                    .filter(a -> session.personId().equals(a.patientPersonId()))
                    .orElseThrow(() -> notTheirs(appointmentId));
            Appointments.requireVersion(appointment, request.expectedVersion());
            if (!canMove(patient, appointment)) {
                throw ProblemException.wrongState("This appointment can't be moved online");
            }
            var slot = store.slot(clinicId, request.slotId()).filter(Slot::online).orElseThrow(ProblemException::notFound);
            if (!slot.isFree(clock.instant())) {
                throw ProblemException.slotTaken();
            }
            store.move(clinicId, appointmentId, slot.id());
            auditLog.recordSuccess("appointment.moved", "appointment", appointmentId, List.of());
            return view(patient, store.appointment(clinicId, appointmentId).orElseThrow());
        });
    }

    private PatientAppointment view(PatientInClinic patient, Appointment a) {
        var clinic = patient.clinic();
        return new PatientAppointment(a.id(), a.version(), clinic.id(), clinic.name(), clinic.timeZone(),
                directory.staffNames(clinic.id()).get(a.clinicianMembershipId()), a.clinicianRole(), a.startsAt(),
                a.kind(), a.channel(), canMove(patient, a));
    }

    private boolean canMove(PatientInClinic patient, Appointment a) {
        return a.status() == AppointmentStatus.BOOKED && a.startsAt().isAfter(clock.instant())
                && store.takesOnlineBookings(patient.clinic().id());
    }

    private Instant startOfToday(ZoneId zone) {
        return LocalDate.now(clock.withZone(zone)).atStartOfDay(zone).toInstant();
    }

    private static AccessRefusedException notTheirs(UUID appointmentId) {
        return new AccessRefusedException(Reason.NOT_THEIR_OWN, "appointment", appointmentId);
    }
}
