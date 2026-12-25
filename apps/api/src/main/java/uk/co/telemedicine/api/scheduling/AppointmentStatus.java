package uk.co.telemedicine.api.scheduling;

import com.fasterxml.jackson.annotation.JsonValue;
import java.util.Locale;

/** Where an appointment stands. */
public enum AppointmentStatus {
    BOOKED, ARRIVED, IN_CONSULTATION, SEEN, CANCELLED;

    /** The value in the contract and in the database. */
    @JsonValue
    public String code() {
        return name().toLowerCase(Locale.ROOT);
    }

    static AppointmentStatus of(String code) {
        return valueOf(code.toUpperCase(Locale.ROOT));
    }
}
