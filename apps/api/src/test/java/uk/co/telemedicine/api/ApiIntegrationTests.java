package uk.co.telemedicine.api;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class ApiIntegrationTests {
    @DynamicPropertySource
    static void databaseProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", TestDatabase::jdbcUrl);
        registry.add("spring.datasource.username", () -> TestDatabase.APP_RUNTIME);
        registry.add("spring.datasource.password", () -> TestDatabase.PASSWORD);
        registry.add("spring.flyway.user", () -> TestDatabase.MIGRATION_OWNER);
        registry.add("spring.flyway.password", () -> TestDatabase.PASSWORD);
    }

    @Autowired
    MockMvc mockMvc;

    @Autowired
    JdbcTemplate jdbcTemplate;

    @Test
    @Timeout(20)
    void exposesLivenessAndReadiness() throws Exception {
        mockMvc.perform(get("/actuator/health/liveness"))
                .andExpect(status().isOk());
        mockMvc.perform(get("/actuator/health/readiness"))
                .andExpect(status().isOk());
    }

    @Test
    @Timeout(20)
    void exposesOpenApi() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(result -> assertThat(result.getResponse().getContentAsString())
                        .contains("\"openapi\""));
    }

    @Test
    @Timeout(20)
    void migrationsAreRecordedAsSuccessful() {
        // The application's role cannot read Flyway's history, so ask as the role that can.
        assertThat(TestDatabase.asMigrationOwner().queryForList(
                "select version from public.flyway_schema_history where success order by installed_rank",
                String.class)).contains("1");
    }

    @Test
    @Timeout(20)
    void applicationConnectsAsTheRestrictedRole() {
        assertThat(jdbcTemplate.queryForObject("select current_user", String.class))
                .isEqualTo(TestDatabase.APP_RUNTIME);
    }

    @Test
    @Timeout(20)
    void applicationRefusesToStartWithARoleThatCouldBypassIsolation() {
        new DatabaseRoleGuard(TestDatabase.asApp()).afterPropertiesSet();

        for (var unsafe : List.of(TestDatabase.asSuperuser(), TestDatabase.asBackupReader(),
                TestDatabase.asMigrationOwner())) {
            assertThatThrownBy(() -> new DatabaseRoleGuard(unsafe).afterPropertiesSet())
                    .isInstanceOf(IllegalStateException.class)
                    .hasMessageContaining("Set DB_USERNAME to app_runtime");
        }
    }
}
