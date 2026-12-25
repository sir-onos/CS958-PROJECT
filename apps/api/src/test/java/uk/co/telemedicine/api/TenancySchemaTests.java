package uk.co.telemedicine.api;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.List;
import org.junit.jupiter.api.Test;

/**
 * Checks the rules every table must follow, by asking PostgreSQL about all of them. A later migration
 * that forgets row-level security, or adds a global table, fails here without anyone writing a test.
 */
class TenancySchemaTests {
    private static final String OUR_TABLES = """
            from pg_class c join pg_namespace n on n.oid = c.relnamespace
            where c.relkind in ('r', 'p') and n.nspname not in ('pg_catalog', 'information_schema', 'public')
            """;
    private static final String HAS_TENANT_ID =
            " and exists (select 1 from pg_attribute a where a.attrelid = c.oid and a.attname = 'tenant_id' %s)";

    @Test
    void onlyDocumentedTablesAreGlobal() {
        // Adding a table here needs a change to ADR-002.
        assertThat(tables(" and not (true " + HAS_TENANT_ID.formatted("") + ")")).containsExactly(
                "identity.organisation", "identity.permission", "identity.permission_set",
                "identity.permission_set_permission", "identity.person");
    }

    @Test
    void everyTenantOwnedTableRequiresAnOwner() {
        assertThat(tables(HAS_TENANT_ID.formatted("and not a.attnotnull")))
                .as("only audit events can happen before a clinic is known")
                .containsExactly("audit.audit_event");
    }

    @Test
    void everyTenantOwnedTableForcesRowLevelSecurity() {
        assertThat(tables(HAS_TENANT_ID.formatted(""))).hasSizeGreaterThanOrEqualTo(8);
        assertThat(tables(HAS_TENANT_ID.formatted("")
                + " and not (c.relrowsecurity and c.relforcerowsecurity)")).isEmpty();
    }

    @Test
    void everyForeignKeyBetweenTenantOwnedTablesIncludesTheTenant() {
        assertThat(TestDatabase.asSuperuser().queryForList("""
                select f.conrelid::regclass || ' ' || f.conname
                from pg_constraint f
                join pg_attribute target on target.attrelid = f.confrelid and target.attname = 'tenant_id'
                where f.contype = 'f' and not target.attnum = any (f.confkey)
                """, String.class)).isEmpty();
    }

    @Test
    void applicationOwnsNothingAndCannotChangeOwnershipOrDeleteHistory() {
        var db = TestDatabase.asSuperuser();
        assertThat(db.queryForObject("""
                select rolsuper or rolbypassrls or rolcreaterole or rolcreatedb
                    or exists (select 1 from pg_class where relowner = r.oid)
                    or exists (select 1 from pg_auth_members where member = r.oid)
                from pg_roles r where rolname = 'app_runtime'
                """, Boolean.class)).isFalse();
        assertThat(tables(HAS_TENANT_ID.formatted("and has_column_privilege('app_runtime', c.oid, a.attnum, 'UPDATE')")))
                .isEmpty();
        assertThat(tables(" and has_table_privilege('app_runtime', c.oid, 'DELETE')"))
                .containsExactly("identity.position_permission_set");
        assertThat(tables(" and has_table_privilege('app_runtime', c.oid, 'TRUNCATE')")).isEmpty();
    }

    @Test
    void applicationCannotCreateTablesOrTurnProtectionOff() {
        for (var sql : List.of(
                "create table public.escape (id int)",
                "create table identity.escape (id int)",
                "create temporary table escape (id int)",
                "alter table identity.membership disable row level security",
                "drop policy tenant_isolation on identity.membership",
                "set role migration_owner")) {
            assertThatThrownBy(() -> TestDatabase.asApp().execute(sql)).as(sql).rootCause()
                    .hasMessageMatching("(?s).*(permission denied|must be owner).*");
        }
    }

    private static List<String> tables(String condition) {
        return TestDatabase.asSuperuser().queryForList(
                "select n.nspname || '.' || c.relname " + OUR_TABLES + condition + " order by 1", String.class);
    }
}
