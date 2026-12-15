package uk.co.telemedicine.api;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
class ApiDocumentationConfiguration {
    @Bean
    OpenAPI telemedicineOpenApi() {
        return new OpenAPI().info(new Info()
                .title("Telemedicine Platform API")
                .version("v1")
                .description("Versioned API foundation. Clinical workflows are not implemented in Phase 1."));
    }
}
