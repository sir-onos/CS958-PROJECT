package uk.co.telemedicine.api;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.catchThrowableOfType;
import static uk.co.telemedicine.api.TestDatabase.*;
import static uk.co.telemedicine.api.identity.AccessRefusedException.Reason.*;
import static uk.co.telemedicine.api.identity.Permission.*;

import java.util.Arrays;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.transaction.IllegalTransactionStateException;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import uk.co.telemedicine.api.audit.AuditLog;
import uk.co.telemedicine.api.identity.AccessRefusedException;
import uk.co.telemedicine.api.identity.ClinicAccess;
import uk.co.telemedicine.api.identity.ClinicSession;
import uk.co.telemedicine.api.identity.GrantedAccess;
import uk.co.telemedicine.api.identity.Permission;

/** Checks access through the running application, connected as app_runtime. */
@SpringBootTest
class ClinicAccessTests {
    @DynamicPropertySource
    static void databaseProperties(DynamicPropertyRegistry registry) {
        TestDatabase.register(registry);
    }

    @Autowired
    ClinicAccess clinicAccess;

    @Autowired
    AuditLog auditLog;

    @Autowired
    JdbcTemplate jdbcTemplate;

    @Autowired
    PlatformTransactionManager transactionManager;

    private UUID clinic;
    private UUID admin;
    private UUID person;
    private UUID membership;

    @BeforeEach
    void aClinicWithOneMember() {
        clinic = newClinic();
        admin = newPerson();
        person = newPerson();
        membership = newMembership(clinic, person);
    }

    @Test
    void theCodeAndTheDatabaseListTheSamePermissions() {
        assertThat(asApp().queryForList("select code from identity.permission", String.class))
                .containsExactlyInAnyOrderElementsOf(Arrays.stream(Permission.values()).map(Permission::code).toList());
    }

    @Test
    void aPositionAllowsOnlyWhatItsSetsContain() {
        var receptionist = givePosition("Receptionist", "front_desk");

        assertThat(perform(APPOINTMENT_BOOK).allowedByPositions()).containsExactly(receptionist);
        for (var permission : List.of(SCHEDULE_MANAGE, CLINICAL_RECORD_READ, CLINICAL_RECORD_WRITE, STAFF_READ,
                STAFF_MANAGE, CLINICIAN_APPROVE, ORGANISATION_MANAGE)) {
            assertRefusedFor(NO_PERMISSION, permission);
        }
    }

    @Test
    void severalPositionsAddUpAndEndingOneLeavesTheOther() {
        var receptionist = givePosition("Receptionist", "front_desk");
        var manager = givePosition("Practice manager", "front_desk", "schedule_management");

        assertThat(perform(APPOINTMENT_READ).allowedByPositions()).containsExactlyInAnyOrder(receptionist, manager);

        endPosition(manager);

        assertRefusedFor(NO_PERMISSION, SCHEDULE_MANAGE);
        assertThat(perform(APPOINTMENT_BOOK).allowedByPositions()).containsExactly(receptionist);
    }

    @Test
    void aPositionThatHasNotStartedGivesNothing() {
        var position = newPosition(clinic, "Receptionist");
        update(clinic, admin, "insert into identity.position_permission_set values (?, ?, 'front_desk')", clinic, position);
        update(clinic, admin, "insert into identity.position_assignment "
                + "(tenant_id, membership_id, person_id, position_id, approved_by, starts_at) "
                + "values (?, ?, ?, ?, ?, now() + interval '1 day')", clinic, membership, person, position, admin);

        assertRefusedFor(NO_PERMISSION, APPOINTMENT_BOOK);
    }

    @Test
    void permissionsDoNotCarryToAnotherClinic() {
        givePosition("Receptionist", "front_desk");
        var otherClinic = newClinic();

        assertRefusedFor(NOT_A_CURRENT_MEMBER, APPOINTMENT_BOOK, otherClinic);
        newMembership(otherClinic, person);
        assertRefusedFor(NO_PERMISSION, APPOINTMENT_BOOK, otherClinic);
    }

    @Test
    void leavingEndsAccessAndReturningDoesNotBringOldPositionsBack() {
        givePosition("Receptionist", "front_desk");
        update(clinic, admin, "update identity.membership set ends_at = now() where id = ?", membership);

        assertRefusedFor(NOT_A_CURRENT_MEMBER, APPOINTMENT_BOOK);

        newMembership(clinic, person);
        assertRefusedFor(NO_PERMISSION, APPOINTMENT_BOOK);
    }

    @Test
    void clinicalAccessNeedsAnApprovedRegistrationButOtherWorkDoesNot() {
        givePosition("Doctor and manager", "clinical_read", "clinical_write", "schedule_management");
        assertRefusedFor(CLINICIAN_NOT_APPROVED, CLINICAL_RECORD_READ);

        var gmc = register("GMC");
        assertRefusedFor(CLINICIAN_NOT_APPROVED, CLINICAL_RECORD_READ);

        setStatus(gmc, "approved");
        perform(CLINICAL_RECORD_READ);
        perform(CLINICAL_RECORD_WRITE);

        setStatus(register("MDCN"), "suspended");
        assertRefusedFor(CLINICIAN_NOT_APPROVED, CLINICAL_RECORD_READ);
        assertRefusedFor(CLINICIAN_NOT_APPROVED, CLINICAL_RECORD_WRITE);
        perform(SCHEDULE_MANAGE);
    }

    @Test
    void lockingAClinicStopsItAndNoOther() {
        givePosition("Receptionist", "front_desk");
        asMigrationOwner().update("update identity.organisation set status = 'locked' where id = ?", clinic);

        assertRefusedFor(CLINIC_NOT_ACTIVE, APPOINTMENT_BOOK);

        clinic = newClinic();
        membership = newMembership(clinic, person);
        givePosition("Receptionist", "front_desk");
        perform(APPOINTMENT_BOOK);
    }

    @Test
    void aRefusalInsideTheWorkUndoesTheWorkAndIsStillLogged() {
        givePosition("Receptionist", "front_desk");

        assertThatThrownBy(() -> clinicAccess.perform(session(), PATIENT_REGISTER, access -> {
            jdbcTemplate.update("insert into patients.patient_record (tenant_id) values (?)", clinic);
            throw new AccessRefusedException(NO_PERMISSION);
        })).isInstanceOf(AccessRefusedException.class);

        assertThat(count(clinic, null, "patients.patient_record")).isZero();
        assertThat(auditEntries()).containsExactly("patient.register refused no_permission");
    }

    @Test
    void aChangeAndItsAuditEntryAreSavedTogetherOrNotAtAll() {
        var receptionist = givePosition("Receptionist", "front_desk");

        clinicAccess.perform(session(), PATIENT_REGISTER, access -> registerPatient(access));
        assertThatThrownBy(() -> clinicAccess.perform(session(), PATIENT_REGISTER, access -> {
            registerPatient(access);
            throw new IllegalStateException("something else went wrong");
        })).hasMessage("something else went wrong");

        assertThat(count(clinic, null, "patients.patient_record")).isOne();
        assertThat(auditEntries()).containsExactly("patient.registered success");
        assertThat(asSuperuser().queryForObject(
                "select position_ids = array[?::uuid] and actor_person_id = ? from audit.audit_event where tenant_id = ?",
                Boolean.class, receptionist, person, clinic)).isTrue();
    }

    @Test
    void theWorkSeesOnlyItsOwnClinicAndNothingStaysAfterwards() {
        givePosition("Receptionist", "front_desk");
        newPatientRecord(clinic);
        newPatientRecord(newClinic());

        List<UUID> seen = clinicAccess.perform(session(), PATIENT_READ,
                access -> jdbcTemplate.queryForList("select tenant_id from patients.patient_record", UUID.class));

        assertThat(seen).containsExactly(clinic);
        assertThat(jdbcTemplate.queryForList("select id from patients.patient_record")).isEmpty();
    }

    @Test
    void clinicWorkCannotBeNestedAndAuditNeedsATransaction() {
        givePosition("Receptionist", "front_desk");

        assertThatThrownBy(() -> new TransactionTemplate(transactionManager).execute(
                status -> clinicAccess.perform(session(), PATIENT_READ, access -> access)))
                .isInstanceOf(IllegalStateException.class).hasMessageContaining("its own transaction");
        assertThatThrownBy(() -> auditLog.recordRefusal("patient.read", "no_permission"))
                .isInstanceOf(IllegalTransactionStateException.class);
    }

    private Object registerPatient(GrantedAccess access) {
        var record = jdbcTemplate.queryForObject(
                "insert into patients.patient_record (tenant_id) values (?) returning id", UUID.class, clinic);
        auditLog.recordSuccess("patient.registered", "patient_record", record, access.allowedByPositions());
        return record;
    }

    private ClinicSession session() {
        return new ClinicSession(person, clinic);
    }

    private GrantedAccess perform(Permission permission) {
        return clinicAccess.perform(session(), permission, access -> access);
    }

    private void assertRefusedFor(AccessRefusedException.Reason reason, Permission permission) {
        assertRefusedFor(reason, permission, clinic);
    }

    private void assertRefusedFor(AccessRefusedException.Reason reason, Permission permission, UUID atClinic) {
        var refusal = catchThrowableOfType(AccessRefusedException.class, () -> clinicAccess.perform(
                new ClinicSession(person, atClinic), permission, access -> {
                    throw new AssertionError("the work must not run");
                }));
        assertThat(refusal.reason()).as(permission.code()).isEqualTo(reason);
        assertThat(refusal.getSuppressed()).as("the refusal was logged").isEmpty();
        assertThat(asSuperuser().queryForObject("select count(*) from audit.audit_event where tenant_id = ? "
                + "and actor_person_id = ? and action = ? and refusal_reason = ?", Integer.class,
                atClinic, person, permission.code(), reason.name().toLowerCase())).isPositive();
    }

    private List<String> auditEntries() {
        return asSuperuser().queryForList("select concat_ws(' ', action, outcome, refusal_reason) "
                + "from audit.audit_event where tenant_id = ? order by occurred_at", String.class, clinic);
    }

    private UUID givePosition(String title, String... permissionSets) {
        var position = newPosition(clinic, title);
        for (var set : permissionSets) {
            update(clinic, admin, "insert into identity.position_permission_set values (?, ?, ?)", clinic, position, set);
        }
        assign(clinic, admin, membership, person, position);
        return position;
    }

    private void endPosition(UUID position) {
        update(clinic, admin, "update identity.position_assignment set ends_at = now() where position_id = ?", position);
    }

    private UUID register(String regulator) {
        return insert(clinic, person, "insert into identity.professional_registration "
                + "(tenant_id, membership_id, person_id, regulator, registration_number) values (?, ?, ?, ?, 'SYNTHETIC')",
                clinic, membership, person, regulator);
    }

    private void setStatus(UUID registration, String status) {
        update(clinic, admin, "update identity.professional_registration "
                + "set status = ?, approved_by = ?, last_checked_at = now() where id = ?", status, admin, registration);
    }
}
