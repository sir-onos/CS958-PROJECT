package uk.co.telemedicine.api;

import java.time.Clock;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
class ClockConfiguration {
    /** Code asks this for the time, so that a test or the local demo can fix it. */
    @Bean
    Clock clock() {
        return Clock.systemUTC();
    }
}
