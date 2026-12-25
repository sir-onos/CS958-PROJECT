package uk.co.telemedicine.api;

import org.springframework.beans.factory.InitializingBean;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * Stops the application from starting with a database role that could get around clinic isolation.
 *
 * <p>PostgreSQL silently ignores row-level security for superusers and BYPASSRLS roles. Without this
 * check, one wrong DB_USERNAME would show every clinic's rows and nothing would fail.
 */
@Component
class DatabaseRoleGuard implements InitializingBean {
    private static final String CAN_BYPASS_ISOLATION = """
            select r.rolsuper
                or r.rolbypassrls
                or exists (select 1 from pg_namespace n where n.nspowner = r.oid)
            from pg_roles r
            where r.rolname = current_user
            """;

    private final JdbcTemplate jdbcTemplate;

    DatabaseRoleGuard(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void afterPropertiesSet() {
        if (!Boolean.FALSE.equals(jdbcTemplate.queryForObject(CAN_BYPASS_ISOLATION, Boolean.class))) {
            throw new IllegalStateException(
                    "The application's database role is a superuser, can bypass row-level security, or owns a schema. "
                            + "Set DB_USERNAME to app_runtime. See database/README.md.");
        }
    }
}
