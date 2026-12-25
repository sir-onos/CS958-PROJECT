package uk.co.telemedicine.api.identity;

import java.util.Objects;
import java.util.UUID;

/**
 * The signed-in person and the one clinic they are working in now.
 *
 * <p>Build this only from the verified sign-in, never from a request body, URL or header that the
 * client controls.
 */
public record ClinicSession(UUID personId, UUID clinicId) implements SignedInSession {
    public ClinicSession {
        Objects.requireNonNull(personId, "personId");
        Objects.requireNonNull(clinicId, "clinicId");
    }
}
