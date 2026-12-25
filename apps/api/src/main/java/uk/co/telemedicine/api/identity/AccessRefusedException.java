package uk.co.telemedicine.api.identity;

import java.util.Locale;
import java.util.UUID;

/** Access was refused. The reason and the record are for the audit log. Do not send them to the client. */
public class AccessRefusedException extends RuntimeException {
    public enum Reason {
        CLINIC_NOT_ACTIVE(false),
        NOT_A_CURRENT_MEMBER(false),
        NO_PERMISSION(false),
        CLINICIAN_NOT_APPROVED(false),
        NOT_IN_THEIR_CARE(true),
        OWN_RECORD(true),
        NOT_A_PATIENT_HERE(true),
        NOT_THEIR_OWN(true);

        private final boolean concealed;

        Reason(boolean concealed) {
            this.concealed = concealed;
        }

        public String code() {
            return name().toLowerCase(Locale.ROOT);
        }
    }

    private final Reason reason;
    private final String resourceType;
    private final UUID resourceId;

    public AccessRefusedException(Reason reason) {
        this(reason, null, null);
    }

    /** @param resourceId what the person asked for, which may not exist */
    public AccessRefusedException(Reason reason, String resourceType, UUID resourceId) {
        super("Access refused");
        this.reason = reason;
        this.resourceType = resourceType;
        this.resourceId = resourceId;
    }

    public Reason reason() {
        return reason;
    }

    public String resourceType() {
        return resourceType;
    }

    public UUID resourceId() {
        return resourceId;
    }

    /** True if the client must be told "not found", so that it does not learn whether the record exists. */
    public boolean isConcealed() {
        return reason.concealed;
    }
}
