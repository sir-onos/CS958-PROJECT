package uk.co.telemedicine.api.patients;

import java.util.List;
import java.util.UUID;
import java.util.function.Function;
import java.util.function.Supplier;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.transaction.support.TransactionTemplate;
import uk.co.telemedicine.api.audit.AuditLog;
import uk.co.telemedicine.api.identity.AccessRefusedException;
import uk.co.telemedicine.api.identity.AccessRefusedException.Reason;
import uk.co.telemedicine.api.identity.ClinicDirectory;
import uk.co.telemedicine.api.identity.PatientSession;

/**
 * The one way for a patient to reach their own data. The patient's side of {@code ClinicAccess}.
 *
 * <p>The database separates clinics, not the patients inside one. So work inside a clinic must still
 * check that each row belongs to {@link PatientInClinic#personId()}.
 */
@Component
public class PatientAccess {
    private final JdbcClient jdbc;
    private final TransactionTemplate transaction;
    private final TransactionTemplate readOnly;
    private final AuditLog auditLog;
    private final ClinicDirectory directory;

    PatientAccess(JdbcClient jdbc, PlatformTransactionManager transactionManager, AuditLog auditLog, ClinicDirectory directory) {
        this.jdbc = jdbc;
        this.transaction = new TransactionTemplate(transactionManager);
        this.readOnly = new TransactionTemplate(transactionManager);
        this.readOnly.setReadOnly(true);
        this.auditLog = auditLog;
        this.directory = directory;
    }

    /** The clinics this person is a patient of, oldest link first. Leaves out a clinic that is locked. */
    public List<UUID> clinicsOf(PatientSession session) {
        return acrossClinics(session, "clinic.list", () -> jdbc
                .sql("select tenant_id from patients.patient_link where person_id = ? and unlinked_at is null order by linked_at, id")
                .param(session.personId()).query(UUID.class).list().stream()
                .filter(id -> directory.clinic(id).active()).toList());
    }

    /**
     * Read-only work with no clinic chosen. Row-level security then shows this person's own clinic links
     * and appointments, at every clinic, and nothing else.
     *
     * @param action what to call this in the audit log if it is refused
     */
    public <T> T acrossClinics(PatientSession session, String action, Supplier<T> work) {
        return run(readOnly, session, null, action, work);
    }

    /**
     * Work in one of the patient's own clinics. Everything it changes is saved together, or not at all.
     *
     * @param action what to call this in the audit log if it is refused
     * @throws AccessRefusedException if they are not a patient there. The refusal is logged first.
     */
    public <T> T perform(PatientSession session, UUID clinicId, String action, Function<PatientInClinic, T> work) {
        return run(transaction, session, clinicId, action, () -> work.apply(check(session, clinicId)));
    }

    private PatientInClinic check(PatientSession session, UUID clinicId) {
        // Look for the link first. A clinic that does not exist has none, so it is refused in the same way.
        var patient = jdbc.sql("""
                select id, patient_record_id from patients.patient_link
                where tenant_id = ? and person_id = ? and unlinked_at is null
                """)
                .param(clinicId).param(session.personId())
                .query((row, n) -> new PatientInClinic(session.personId(), directory.clinic(clinicId),
                        row.getObject("id", UUID.class), row.getObject("patient_record_id", UUID.class)))
                .optional().orElseThrow(() -> new AccessRefusedException(Reason.NOT_A_PATIENT_HERE));
        if (!patient.clinic().active()) {
            throw new AccessRefusedException(Reason.CLINIC_NOT_ACTIVE);
        }
        return patient;
    }

    private <T> T run(TransactionTemplate template, PatientSession session, UUID clinicId, String action, Supplier<T> work) {
        if (TransactionSynchronizationManager.isActualTransactionActive()) {
            // Joining an open transaction could switch it to another clinic halfway through.
            throw new IllegalStateException("Patient access must start its own transaction");
        }
        try {
            return template.execute(status -> {
                enter(session, clinicId);
                return work.get();
            });
        } catch (AccessRefusedException refusal) {
            recordInOwnTransaction(session, clinicId, action, refusal);
            throw refusal;
        }
    }

    private void enter(PatientSession session, UUID clinicId) {
        // The last argument, true, makes PostgreSQL forget the values when the transaction ends.
        jdbc.sql("""
                select set_config('app.current_tenant_id', ?, true), set_config('app.current_person_id', ?, true),
                       set_config('app.current_patient_person_id', ?, true)
                """)
                .param(clinicId == null ? "" : clinicId.toString())
                .param(session.personId().toString()).param(session.personId().toString())
                .query().singleRow();
    }

    private void recordInOwnTransaction(PatientSession session, UUID clinicId, String action, AccessRefusedException refusal) {
        try {
            transaction.executeWithoutResult(status -> {
                enter(session, clinicId);
                auditLog.recordRefusal(action, refusal.reason().code(), refusal.resourceType(), refusal.resourceId());
            });
        } catch (RuntimeException auditFailure) {
            // Access stays refused. The failure travels with the refusal, so it is not lost.
            refusal.addSuppressed(auditFailure);
        }
    }
}
