package uk.co.telemedicine.api.scheduling;

import java.time.Instant;
import java.util.UUID;

/**
 * An appointment with its time and clinician.
 *
 * @param patientPersonId empty for a patient who has no login
 */
record Appointment(UUID id, int version, UUID slotId, Instant startsAt, UUID clinicianId, UUID clinicianPersonId,
        UUID clinicianMembershipId, String clinicianRole, AppointmentStatus status, AppointmentKind kind, Channel channel,
        boolean bookedOnline, Instant bookedAt, UUID patientRecordId, UUID patientPersonId) {
}
