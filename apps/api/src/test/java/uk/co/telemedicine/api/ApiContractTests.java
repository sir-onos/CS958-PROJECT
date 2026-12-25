package uk.co.telemedicine.api;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;

import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpMethod;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;

/** The application as it is deployed, without the local demo. */
@SpringBootTest
@AutoConfigureMockMvc
class ApiContractTests {
    @DynamicPropertySource
    static void databaseProperties(DynamicPropertyRegistry registry) {
        TestDatabase.register(registry);
    }

    @Autowired
    MockMvc mockMvc;

    @Autowired
    RequestMappingHandlerMapping requestMappingHandlerMapping;

    @Test
    void theApiHasEveryOperationInTheContractAndNoOthers() {
        var built = requestMappingHandlerMapping.getHandlerMethods().keySet().stream()
                .flatMap(mapping -> mapping.getPatternValues().stream().filter(path -> path.startsWith("/api/"))
                        .flatMap(path -> mapping.getMethodsCondition().getMethods().stream()
                                .map(method -> new Contract.Operation(method.name(), path))))
                .toList();

        assertThat(built).containsExactlyInAnyOrderElementsOf(Contract.operations());
    }

    @Test
    void withoutASignInProviderEveryRequestIsRefused() throws Exception {
        for (var operation : Contract.operations()) {
            var path = operation.path().replaceAll("\\{\\w+}", UUID.randomUUID().toString());
            for (var token : new String[] {null, "Bearer demo-amara", "Bearer ", "Basic abc"}) {
                var request = request(HttpMethod.valueOf(operation.method()), path);
                if (token != null) {
                    request.header("Authorization", token);
                }
                var response = mockMvc.perform(request).andReturn().getResponse();
                assertThat(response.getStatus()).as("%s with %s", operation, token).isEqualTo(401);
                Contract.assertAllows(operation.method(), path, 401, response.getContentAsString());
            }
        }
    }

    @Test
    void theDemosResetIsNotPartOfTheApplication() throws Exception {
        assertThat(mockMvc.perform(request(HttpMethod.POST, "/demo/reset")).andReturn().getResponse().getStatus()).isEqualTo(404);
    }
}
