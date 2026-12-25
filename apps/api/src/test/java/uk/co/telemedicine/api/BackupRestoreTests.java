package uk.co.telemedicine.api;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static uk.co.telemedicine.api.TestDatabase.*;

import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

/** Uses the same pg_dump and pg_restore options as scripts/database, without the encryption step. */
class BackupRestoreTests {
    @Test
    void aBackupHoldsEveryClinicAndRestoresWithItsProtection() throws Exception {
        newPatientRecord(newClinic());
        newPatientRecord(newClinic());
        var original = asSuperuser().queryForObject("select count(*) from patients.patient_record", Integer.class);

        run("pg_dump", "--format=custom", "--username", BACKUP_READER, "--dbname", "telemedicine", "--file", "/tmp/test.dump");
        run("createdb", "--username", SUPERUSER, "restore_test");
        run("pg_restore", "--exit-on-error", "--clean", "--if-exists", "--username", SUPERUSER,
                "--dbname", "restore_test", "/tmp/test.dump");

        assertThat(restoredAs(SUPERUSER).queryForObject("select count(*) from patients.patient_record", Integer.class))
                .isEqualTo(original).isGreaterThanOrEqualTo(2);
        assertThat(restoredAs(APP_RUNTIME).queryForObject("select count(*) from patients.patient_record", Integer.class))
                .as("the application still has its rights, and row-level security still applies").isZero();
        assertThat(restoredAs(SUPERUSER).queryForObject(
                "select relowner::regrole::text from pg_class where oid = 'patients.patient_record'::regclass", String.class))
                .isEqualTo(MIGRATION_OWNER);
    }

    @Test
    void theBackupRoleCannotWrite() {
        assertThatThrownBy(
                () -> asBackupReader().update("insert into identity.person default values"))
                .rootCause().hasMessageMatching("(?s).*(permission denied|read-only transaction).*");
    }

    private static JdbcTemplate restoredAs(String role) {
        return new JdbcTemplate(new DriverManagerDataSource(
                jdbcUrl().replace("/telemedicine", "/restore_test"), role, PASSWORD));
    }

    private static void run(String... command) throws Exception {
        var result = POSTGRES.execInContainer(command);
        assertThat(result.getExitCode()).as(result.getStderr()).isZero();
    }
}
