package uk.co.telemedicine.api.scheduling;

import com.fasterxml.jackson.annotation.JsonValue;
import java.util.Locale;

/** A general category that reception may see. A value never names a condition. */
public enum AppointmentKind {
    NEW_PROBLEM, FOLLOW_UP, ROUTINE;

    /** The value in the contract and in the database. */
    @JsonValue
    public String code() {
        return name().toLowerCase(Locale.ROOT);
    }

    static AppointmentKind of(String code) {
        return valueOf(code.toUpperCase(Locale.ROOT));
    }
}
