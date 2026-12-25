package uk.co.telemedicine.api.identity;

import java.util.Objects;
import java.util.UUID;

/** Someone signed in to look after their own care. It names no clinic, because they can have several. */
public record PatientSession(UUID personId) implements SignedInSession {
    public PatientSession {
        Objects.requireNonNull(personId, "personId");
    }
}
