package uk.co.telemedicine.api.identity;

import java.util.List;
import java.util.UUID;

/**
 * Proof that a permission check passed.
 *
 * @param allowedByPositions every position that allowed the action, for the audit log
 */
public record GrantedAccess(ClinicSession session, Permission permission, List<UUID> allowedByPositions) {
    public GrantedAccess {
        allowedByPositions = List.copyOf(allowedByPositions);
    }
}
