package uk.co.telemedicine.localdemo;

import java.net.URI;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import org.springframework.boot.flyway.autoconfigure.FlywayMigrationInitializer;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;
import uk.co.telemedicine.api.identity.SessionVerifier;

/** Made-up clinics, a fixed time of day, and tokens that let anyone be a made-up person. */
@TestConfiguration(proxyBeanMethods = false)
public class LocalDemoConfiguration {
    private static final Set<String> THIS_COMPUTER = Set.of("localhost", "127.0.0.1", "[::1]");

    /**
     * Always 10:08 in the morning at the clinic, as in the mock API, so that there are times left to
     * book. DEMO_TODAY fixes the day as well.
     */
    @Bean
    @Primary
    Clock demoClock(Environment environment) {
        var today = Optional.ofNullable(environment.getProperty("demo.today")).filter(day -> !day.isBlank())
                .map(LocalDate::parse).orElseGet(() -> LocalDate.now(DemoData.LONDON));
        return Clock.fixed(today.atTime(LocalTime.of(10, 8)).atZone(DemoData.LONDON).toInstant(), ZoneOffset.UTC);
    }

    /** Waits for Flyway, because it writes to the tables that Flyway creates. */
    @Bean
    DemoData demoData(Environment environment, Clock clock, FlywayMigrationInitializer migrated) {
        var url = environment.getRequiredProperty("spring.datasource.url");
        requireThisComputer(url);
        // The application's own role cannot create a clinic, so the demo data uses the migration role.
        return new DemoData(new DriverManagerDataSource(url, environment.getRequiredProperty("spring.flyway.user"),
                environment.getRequiredProperty("spring.flyway.password")), LocalDate.now(clock.withZone(DemoData.LONDON)));
    }

    static void requireThisComputer(String jdbcUrl) {
        var host = jdbcUrl.startsWith("jdbc:postgresql://") ? URI.create(jdbcUrl.substring("jdbc:".length())).getHost() : null;
        if (host == null || !THIS_COMPUTER.contains(host)) {
            throw new IllegalStateException("The local demo only runs against a database on this computer");
        }
    }

    @Bean
    SessionVerifier demoSessionVerifier(DemoData demoData) {
        return token -> Optional.ofNullable(demoData.sessions().get(token));
    }

    @RestController
    static class ResetController {
        private final DemoData demoData;

        ResetController(DemoData demoData) {
            this.demoData = demoData;
        }

        /** Starts again with new clinics. Deletes nothing: the earlier ones stay in the database, unused. */
        @PostMapping("/demo/reset")
        Map<String, Boolean> reset() {
            demoData.startAgain();
            return Map.of("ok", true);
        }
    }
}
