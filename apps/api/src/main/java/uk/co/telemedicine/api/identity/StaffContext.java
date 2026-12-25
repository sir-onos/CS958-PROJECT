package uk.co.telemedicine.api.identity;

import java.util.Set;

/** What a member of staff can do at the clinic they are working in now. */
public record StaffContext(String displayName, Clinic clinic, Set<Permission> permissions) {
    public StaffContext {
        permissions = Set.copyOf(permissions);
    }
}
