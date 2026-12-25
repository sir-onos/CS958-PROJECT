package uk.co.telemedicine.api;

import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import java.util.List;
import java.util.UUID;
import java.util.function.Consumer;
import java.util.function.Function;
import org.assertj.core.api.AbstractThrowableAssert;
import org.flywaydb.core.Flyway;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DataSourceTransactionManager;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.transaction.support.TransactionTemplate;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.utility.MountableFile;

/**
 * One PostgreSQL 18 container for the whole test run, set up as Docker Compose sets it up: the same
 * role script, then the real Flyway migrations as migration_owner.
 *
 * <p>If Docker is missing, tests that use this class fail. They are never skipped, because a skipped
 * isolation test looks the same as a passing one. Tests share the database, so each creates its own
 * clinics and people.
 */
final class TestDatabase {
    static final String APP_RUNTIME = "app_runtime";
    static final String MIGRATION_OWNER = "migration_owner";
    static final String BACKUP_READER = "backup_reader";
    static final String SUPERUSER = "telemedicine";
    static final String PASSWORD = "test-only-password";

    static final PostgreSQLContainer POSTGRES = new PostgreSQLContainer("postgres:18")
            .withDatabaseName("telemedicine")
            .withUsername(SUPERUSER)
            .withPassword(PASSWORD)
            .withEnv("APP_RUNTIME_PASSWORD", PASSWORD)
            .withEnv("MIGRATION_OWNER_PASSWORD", PASSWORD)
            .withEnv("BACKUP_READER_PASSWORD", PASSWORD)
            .withCopyFileToContainer(
                    MountableFile.forHostPath("../../database/roles/create-roles.sql"),
                    "/docker-entrypoint-initdb.d/01-create-roles.sql");

    // A pool of one connection, so that every transaction reuses it. A setting that leaks from one
    // request to the next would show up here.
    private static final HikariDataSource APP_POOL;
    private static final TransactionTemplate APP_TRANSACTION;

    static {
        POSTGRES.start();
        Flyway.configure()
                .dataSource(jdbcUrl(), MIGRATION_OWNER, PASSWORD)
                .locations("classpath:db/migration")
                .load()
                .migrate();
        var config = new HikariConfig();
        config.setJdbcUrl(jdbcUrl());
        config.setUsername(APP_RUNTIME);
        config.setPassword(PASSWORD);
        config.setMaximumPoolSize(1);
        APP_POOL = new HikariDataSource(config);
        APP_TRANSACTION = new TransactionTemplate(new DataSourceTransactionManager(APP_POOL));
    }

    private TestDatabase() {
    }

    static String jdbcUrl() {
        return POSTGRES.getJdbcUrl();
    }

    /** Points a Spring Boot test at this database, with the same roles as the real application. */
    static void register(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", TestDatabase::jdbcUrl);
        registry.add("spring.datasource.username", () -> APP_RUNTIME);
        registry.add("spring.datasource.password", () -> PASSWORD);
        registry.add("spring.datasource.hikari.maximum-pool-size", () -> 1);
        registry.add("spring.flyway.user", () -> MIGRATION_OWNER);
        registry.add("spring.flyway.password", () -> PASSWORD);
    }

    static JdbcTemplate asApp() {
        return new JdbcTemplate(APP_POOL);
    }

    static JdbcTemplate asMigrationOwner() {
        return connectAs(MIGRATION_OWNER);
    }

    /** Runs setup as migration_owner inside one clinic. Row-level security applies to that role too. */
    static void asMigrationOwnerInClinic(UUID tenantId, Consumer<JdbcTemplate> work) {
        var owner = new DriverManagerDataSource(jdbcUrl(), MIGRATION_OWNER, PASSWORD);
        new TransactionTemplate(new DataSourceTransactionManager(owner)).executeWithoutResult(status -> {
            var db = new JdbcTemplate(owner);
            setContext(db, "app.current_tenant_id", tenantId);
            work.accept(db);
        });
    }

    static JdbcTemplate asBackupReader() {
        return connectAs(BACKUP_READER);
    }

    static JdbcTemplate asSuperuser() {
        return connectAs(SUPERUSER);
    }

    private static JdbcTemplate connectAs(String role) {
        return new JdbcTemplate(new DriverManagerDataSource(jdbcUrl(), role, PASSWORD));
    }

    /** Runs work as the application would: one transaction, with the clinic and person set inside it. */
    static <T> T inSession(UUID tenantId, UUID personId, Function<JdbcTemplate, T> work) {
        return APP_TRANSACTION.execute(status -> {
            var app = asApp();
            setContext(app, "app.current_tenant_id", tenantId);
            setContext(app, "app.current_person_id", personId);
            return work.apply(app);
        });
    }

    static int update(UUID tenantId, UUID personId, String sql, Object... args) {
        return inSession(tenantId, personId, app -> app.update(sql, args));
    }

    static UUID insert(UUID tenantId, UUID personId, String sql, Object... args) {
        return inSession(tenantId, personId, app -> app.queryForObject(sql + " returning id", UUID.class, args));
    }

    static List<UUID> uuids(UUID tenantId, UUID personId, String sql, Object... args) {
        return inSession(tenantId, personId, app -> app.queryForList(sql, UUID.class, args));
    }

    static int count(UUID tenantId, UUID personId, String table) {
        return inSession(tenantId, personId, app -> app.queryForObject("select count(*) from " + table, Integer.class));
    }

    /** Asserts that the database itself refuses the statement, and returns its reason. */
    static AbstractThrowableAssert<?, ?> assertRefused(UUID tenantId, UUID personId, String sql, Object... args) {
        return assertThatThrownBy(() -> update(tenantId, personId, sql, args)).rootCause();
    }

    private static void setContext(JdbcTemplate app, String name, UUID value) {
        if (value != null) {
            app.queryForObject("select set_config(?, ?, true)", String.class, name, value.toString());
        }
    }

    // Synthetic fixtures

    /** The application cannot create organisations yet, so this uses the migration role. */
    static UUID newClinic() {
        return asMigrationOwner().queryForObject(
                "insert into identity.organisation (name, phone) values ('Synthetic clinic', '020 7946 0000') returning id", UUID.class);
    }

    static UUID newPerson() {
        return insert(null, null, "insert into identity.person default values");
    }

    static UUID newMembership(UUID clinic, UUID person) {
        return insert(clinic, null,
                "insert into identity.membership (tenant_id, person_id, display_name) values (?, ?, 'Synthetic Staff')",
                clinic, person);
    }

    static UUID newPosition(UUID clinic, String title) {
        return insert(clinic, null, "insert into identity.position (tenant_id, title) values (?, ?)", clinic, title);
    }

    static UUID assign(UUID clinic, UUID approver, UUID membership, UUID person, UUID position) {
        return insert(clinic, approver, ASSIGN, clinic, membership, person, position, approver);
    }

    static final String ASSIGN = "insert into identity.position_assignment "
            + "(tenant_id, membership_id, person_id, position_id, approved_by) values (?, ?, ?, ?, ?)";

    static UUID newPatientRecord(UUID clinic) {
        return insert(clinic, null, NEW_RECORD, clinic);
    }

    static final String NEW_RECORD = "insert into patients.patient_record "
            + "(tenant_id, full_name, date_of_birth, phone, clinic_number) "
            + "values (?, 'Synthetic Patient', '1990-01-01', '020 7946 0001', gen_random_uuid()::text)";

    static UUID link(UUID clinic, UUID record, UUID person) {
        return insert(clinic, null, LINK, clinic, record, person);
    }

    static final String LINK =
            "insert into patients.patient_link (tenant_id, patient_record_id, person_id) values (?, ?, ?)";
}
