package uk.co.telemedicine.api;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springdoc.core.utils.SpringDocUtils;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import uk.co.telemedicine.api.identity.ClinicSession;
import uk.co.telemedicine.api.identity.PatientSession;
import uk.co.telemedicine.api.identity.SignedInSession;

@Configuration
class ApiDocumentationConfiguration {
    static {
        // The session comes from the token, so it is not something a caller sends.
        SpringDocUtils.getConfig().addRequestWrapperToIgnore(SignedInSession.class, ClinicSession.class, PatientSession.class);
    }

    @Bean
    OpenAPI telemedicineOpenApi() {
        return new OpenAPI().info(new Info()
                .title("Telemedicine Platform API")
                .version("v1")
                .description("Generated from the code. The contract is packages/contracts/telemedicine-v1.yaml."));
    }
}
