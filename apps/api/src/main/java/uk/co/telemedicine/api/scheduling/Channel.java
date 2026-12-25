package uk.co.telemedicine.api.scheduling;

import com.fasterxml.jackson.annotation.JsonValue;
import java.util.Locale;

/** How the patient is seen. */
public enum Channel {
    VIDEO, PHONE, IN_PERSON;

    /** The value in the contract and in the database. */
    @JsonValue
    public String code() {
        return name().toLowerCase(Locale.ROOT);
    }

    static Channel of(String code) {
        return valueOf(code.toUpperCase(Locale.ROOT));
    }
}
