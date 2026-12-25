package uk.co.telemedicine.api.audit;

import java.util.Collection;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Adds entries to the shared audit log. The application cannot read them back.
 *
 * <p>The clinic and person come from the current transaction and not from the caller, so an entry
 * cannot name the wrong one. Never pass secrets or clinical content.
 */
@Component
public class AuditLog {
    private final JdbcTemplate jdbcTemplate;

    public AuditLog(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    /**
     * Records a completed action in the same transaction as the change itself, so that neither is
     * saved without the other.
     *
     * @param allowedByPositions every position that allowed the action
     */
    @Transactional(propagation = Propagation.MANDATORY)
    public void recordSuccess(String action, String resourceType, UUID resourceId, Collection<UUID> allowedByPositions) {
        jdbcTemplate.update("""
                insert into audit.audit_event
                    (tenant_id, actor_person_id, action, outcome, resource_type, resource_id, position_ids)
                values (identity.current_tenant_id(), identity.current_person_id(), ?, 'success', ?, ?, ?::uuid[])
                """, action, resourceType, resourceId,
                allowedByPositions.stream().map(UUID::toString).collect(Collectors.joining(",", "{", "}")));
    }

    /** Records refused access. Use a separate transaction, because the refused one is rolled back. */
    @Transactional(propagation = Propagation.MANDATORY)
    public void recordRefusal(String action, String reason) {
        recordRefusal(action, reason, null, null);
    }

    /** @param resourceId what the person asked for, which may not exist */
    @Transactional(propagation = Propagation.MANDATORY)
    public void recordRefusal(String action, String reason, String resourceType, UUID resourceId) {
        jdbcTemplate.update("""
                insert into audit.audit_event
                    (tenant_id, actor_person_id, action, outcome, refusal_reason, resource_type, resource_id)
                values (identity.current_tenant_id(), identity.current_person_id(), ?, 'refused', ?, ?, ?)
                """, action, reason, resourceType, resourceId);
    }
}
