package uk.co.telemedicine.api.scheduling;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;
import uk.co.telemedicine.api.patients.PatientContact;

/** What staff see without clinical access. It has no field for the patient's description, on purpose. */
public record ScheduledAppointment(UUID id, int version, UUID slotId, UUID clinicianId, Instant startsAt,
        AppointmentStatus status, AppointmentKind kind, Channel channel, boolean bookedOnline, LocalDate bookedOn,
        PatientContact patient) {
}
