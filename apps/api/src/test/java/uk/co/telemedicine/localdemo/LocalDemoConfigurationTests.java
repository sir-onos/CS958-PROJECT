package uk.co.telemedicine.localdemo;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.List;
import org.junit.jupiter.api.Test;

class LocalDemoConfigurationTests {
    @Test
    void theDemoRefusesADatabaseOnAnotherComputer() {
        for (var url : List.of("jdbc:postgresql://localhost:5432/telemedicine", "jdbc:postgresql://127.0.0.1/telemedicine")) {
            assertThatCode(() -> LocalDemoConfiguration.requireThisComputer(url)).as(url).doesNotThrowAnyException();
        }
        for (var url : List.of("jdbc:postgresql://db.example.com:5432/telemedicine", "jdbc:postgresql://localhost.example.com/x",
                "jdbc:postgresql://localhost:5432,db.example.com:5432/telemedicine", "jdbc:postgresql:telemedicine")) {
            assertThatThrownBy(() -> LocalDemoConfiguration.requireThisComputer(url)).as(url)
                    .isInstanceOf(IllegalStateException.class).hasMessageContaining("on this computer");
        }
    }
}
