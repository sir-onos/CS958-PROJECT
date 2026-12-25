package uk.co.telemedicine.api.identity;

import java.util.Locale;

/** Access was refused. The reason is for the audit log. Do not send it to the client. */
public class AccessRefusedException extends RuntimeException {
    public enum Reason {
        CLINIC_NOT_ACTIVE,
        NOT_A_CURRENT_MEMBER,
        NO_PERMISSION,
        CLINICIAN_NOT_APPROVED;

        String code() {
            return name().toLowerCase(Locale.ROOT);
        }
    }

    private final Reason reason;

    public AccessRefusedException(Reason reason) {
        super("Access refused");
        this.reason = reason;
    }

    public Reason reason() {
        return reason;
    }
}
