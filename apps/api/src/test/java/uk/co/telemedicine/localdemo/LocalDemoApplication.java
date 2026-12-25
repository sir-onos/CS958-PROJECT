package uk.co.telemedicine.localdemo;

import java.util.stream.Stream;
import org.springframework.boot.SpringApplication;
import uk.co.telemedicine.api.ApiApplication;

/**
 * Runs the real API with made-up clinics and a stand-in for sign-in: {@code mvnw spring-boot:test-run}.
 *
 * <p>It is in the test sources on purpose. Maven never packages them, so the application that gets
 * deployed does not contain this and has no switch that could turn it on.
 */
public class LocalDemoApplication {
    public static void main(String[] args) {
        // Last, so that it wins: only this computer can reach the demo.
        var localOnly = Stream.concat(Stream.of(args), Stream.of("--server.address=127.0.0.1")).toArray(String[]::new);
        SpringApplication.from(ApiApplication::main).with(LocalDemoConfiguration.class).run(localOnly);
    }
}
