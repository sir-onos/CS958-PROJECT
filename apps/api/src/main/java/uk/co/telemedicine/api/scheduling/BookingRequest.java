package uk.co.telemedicine.api.scheduling;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.UUID;

/** @param privateNote the patient's own description. Clinical. Never log it or show it to reception. */
record BookingRequest(@NotNull UUID slotId, @NotNull AppointmentKind kind, @NotNull Channel channel,
        @Size(min = 1, max = 500) String privateNote) {
    /** The patient's words, or null if they wrote nothing but spaces. */
    String reason() {
        return privateNote == null || privateNote.isBlank() ? null : privateNote.strip();
    }

    /** Leaves out the note, so that it cannot reach a log by accident. */
    @Override
    public String toString() {
        return "BookingRequest[slotId=" + slotId + "]";
    }
}
