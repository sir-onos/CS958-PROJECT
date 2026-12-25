package uk.co.telemedicine.api.identity;

import java.util.List;
import java.util.UUID;
import java.util.function.Function;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.transaction.support.TransactionTemplate;
import uk.co.telemedicine.api.audit.AuditLog;
import uk.co.telemedicine.api.identity.AccessRefusedException.Reason;

/**
 * The one way to work with a clinic's data. It opens a transaction for one clinic, checks that the
 * person may do this there, and only then runs the work.
 *
 * <p>Nothing is cached. Ending a position, suspending a clinician or locking a clinic takes effect on
 * the next call.
 *
 * <p>This checks the clinic and the permission. It does not check that a patient is in the person's
 * care. Code that opens a patient's record must check that inside the work, and throw
 * {@link AccessRefusedException}, which is logged in the same way.
 */
@Component
public class ClinicAccess {
    private final JdbcTemplate jdbcTemplate;
    private final TransactionTemplate transaction;
    private final AuditLog auditLog;

    public ClinicAccess(JdbcTemplate jdbcTemplate, PlatformTransactionManager transactionManager, AuditLog auditLog) {
        this.jdbcTemplate = jdbcTemplate;
        this.transaction = new TransactionTemplate(transactionManager);
        this.auditLog = auditLog;
    }

    /**
     * Runs the work if the person holds the permission at this clinic. Everything the work changes is
     * saved together, or not at all.
     *
     * @throws AccessRefusedException if access is refused. The refusal is logged first.
     */
    public <T> T perform(ClinicSession session, Permission permission, Function<GrantedAccess, T> work) {
        if (TransactionSynchronizationManager.isActualTransactionActive()) {
            // Joining an open transaction could switch it to another clinic halfway through.
            throw new IllegalStateException("Clinic access must start its own transaction");
        }
        try {
            return transaction.execute(status -> {
                enter(session);
                return work.apply(check(session, permission));
            });
        } catch (AccessRefusedException refusal) {
            recordInOwnTransaction(session, permission, refusal);
            throw refusal;
        }
    }

    private void enter(ClinicSession session) {
        // The last argument, true, makes PostgreSQL forget the values when the transaction ends.
        jdbcTemplate.queryForList(
                "select set_config('app.current_tenant_id', ?, true), set_config('app.current_person_id', ?, true)",
                session.clinicId().toString(), session.personId().toString());
    }

    private GrantedAccess check(ClinicSession session, Permission permission) {
        if (!isClinicActive(session)) {
            throw new AccessRefusedException(Reason.CLINIC_NOT_ACTIVE);
        }
        if (!isCurrentMember(session)) {
            throw new AccessRefusedException(Reason.NOT_A_CURRENT_MEMBER);
        }
        var positions = currentPositionsAllowing(session, permission);
        if (positions.isEmpty()) {
            throw new AccessRefusedException(Reason.NO_PERMISSION);
        }
        if (permission.approvedClinicianOnly() && !isApprovedClinician(session)) {
            throw new AccessRefusedException(Reason.CLINICIAN_NOT_APPROVED);
        }
        return new GrantedAccess(session, permission, positions);
    }

    private boolean isClinicActive(ClinicSession session) {
        return exists("select 1 from identity.organisation where id = ? and status = 'active'", session.clinicId());
    }

    private boolean isCurrentMember(ClinicSession session) {
        return exists("""
                select 1 from identity.membership
                where tenant_id = ? and person_id = ? and starts_at <= now() and (ends_at is null or ends_at > now())
                """, session.clinicId(), session.personId());
    }

    private List<UUID> currentPositionsAllowing(ClinicSession session, Permission permission) {
        // The membership is checked again here, so that an assignment left over from an earlier,
        // ended membership gives nothing.
        return jdbcTemplate.queryForList("""
                select distinct a.position_id
                from identity.position_assignment a
                join identity.membership m on m.tenant_id = a.tenant_id and m.id = a.membership_id
                join identity.position_permission_set s
                    on s.tenant_id = a.tenant_id and s.position_id = a.position_id
                join identity.permission_set_permission p on p.permission_set_code = s.permission_set_code
                where a.tenant_id = ? and a.person_id = ? and p.permission_code = ?
                  and a.starts_at <= now() and (a.ends_at is null or a.ends_at > now())
                  and m.starts_at <= now() and (m.ends_at is null or m.ends_at > now())
                """, UUID.class, session.clinicId(), session.personId(), permission.code());
    }

    private boolean isApprovedClinician(ClinicSession session) {
        // Someone registered with two regulators and suspended by one of them has no clinical access.
        return Boolean.TRUE.equals(jdbcTemplate.queryForObject("""
                select coalesce(bool_or(r.status = 'approved') and not bool_or(r.status = 'suspended'), false)
                from identity.professional_registration r
                join identity.membership m on m.tenant_id = r.tenant_id and m.id = r.membership_id
                where r.tenant_id = ? and r.person_id = ?
                  and m.starts_at <= now() and (m.ends_at is null or m.ends_at > now())
                """, Boolean.class, session.clinicId(), session.personId()));
    }

    private boolean exists(String query, Object... args) {
        return !jdbcTemplate.queryForList(query, args).isEmpty();
    }

    private void recordInOwnTransaction(ClinicSession session, Permission permission, AccessRefusedException refusal) {
        try {
            transaction.executeWithoutResult(status -> {
                enter(session);
                auditLog.recordRefusal(permission.code(), refusal.reason().code());
            });
        } catch (RuntimeException auditFailure) {
            // Access stays refused. The failure travels with the refusal, so it is not lost.
            refusal.addSuppressed(auditFailure);
        }
    }
}
