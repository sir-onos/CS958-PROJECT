package uk.co.telemedicine.api;

import static org.assertj.core.api.Assertions.assertThat;

import com.networknt.schema.Schema;
import com.networknt.schema.SchemaRegistry;
import com.networknt.schema.SpecificationVersion;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.yaml.snakeyaml.Yaml;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** packages/contracts/telemedicine-v1.yaml, for checking that the API does what it says. */
final class Contract {
    static final JsonMapper JSON = JsonMapper.builder().build();
    private static final JsonNode DOCUMENT = read();
    private static final SchemaRegistry SCHEMAS = SchemaRegistry.withDefaultDialect(SpecificationVersion.DRAFT_2020_12);

    record Operation(String method, String path) {
        boolean matches(String actualMethod, String actualPath) {
            return method.equals(actualMethod) && actualPath.matches(path.replaceAll("\\{\\w+}", "[^/]+"));
        }
    }

    private Contract() {
    }

    static List<Operation> operations() {
        var operations = new ArrayList<Operation>();
        DOCUMENT.get("paths").properties().forEach(path -> path.getValue().propertyNames()
                .forEach(method -> operations.add(new Operation(method.toUpperCase(), path.getKey()))));
        return operations;
    }

    /** Asserts that the contract allows this reply, with no missing or extra fields. */
    static void assertAllows(String method, String path, int status, String body) {
        var operation = operations().stream().filter(o -> o.matches(method, path)).findFirst()
                .orElseThrow(() -> new AssertionError("Not in the contract: " + method + " " + path));
        var responses = DOCUMENT.get("paths").get(operation.path()).get(method.toLowerCase()).get("responses");
        var response = resolve(responses.has("" + status) ? responses.get("" + status) : responses.get("default"));
        assertThat(status >= 400 || responses.has("" + status)).as("%s %s answered %d", method, path, status).isTrue();
        var schema = response.get("content").iterator().next().get("schema");
        var errors = schema(schema).validate(JSON.readTree(body),
                context -> context.executionConfig(config -> config.formatAssertionsEnabled(true)));
        assertThat(errors).as("%s %s answered %d %s", method, path, status, body).isEmpty();
    }

    private static Schema schema(JsonNode schema) {
        var whole = new HashMap<String, Object>();
        schema.properties().forEach(p -> whole.put(p.getKey(), p.getValue()));
        whole.put("components", DOCUMENT.get("components"));
        return SCHEMAS.getSchema(JSON.<JsonNode>valueToTree(whole));
    }

    private static JsonNode resolve(JsonNode node) {
        return node.has("$ref") ? DOCUMENT.at(node.get("$ref").asString().substring(1)) : node;
    }

    private static JsonNode read() {
        try {
            Map<String, Object> yaml = new Yaml().load(Files.readString(Path.of("../../packages/contracts/telemedicine-v1.yaml")));
            return JSON.valueToTree(yaml);
        } catch (IOException missing) {
            throw new IllegalStateException(missing);
        }
    }
}
