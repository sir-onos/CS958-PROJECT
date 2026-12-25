package uk.co.telemedicine.api.scheduling;

import java.time.Instant;
import java.util.UUID;

/**
 * A published time.
 *
 * @param taken  an appointment that is not cancelled holds it
 * @param online patients can book it themselves
 */
record Slot(UUID id, UUID clinicianId, Instant startsAt, boolean taken, boolean online) {
    boolean isFree(Instant now) {
        return !taken && startsAt.isAfter(now);
    }
}
