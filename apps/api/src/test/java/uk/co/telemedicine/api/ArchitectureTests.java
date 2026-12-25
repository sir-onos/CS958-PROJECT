package uk.co.telemedicine.api;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.lang.ArchRule;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;
import uk.co.telemedicine.api.identity.SessionVerifier;

class ArchitectureTests {
    private static final ArchRule SCHEDULING_MUST_NOT_ACCESS_IDENTITY_INTERNALS =
            noClasses()
                    .that().resideInAPackage("..scheduling..")
                    .should().dependOnClassesThat().resideInAPackage("..identity.internal..");

    @Test
    void declaredModulesAreRecognisedAndVerified() {
        var modules = ApplicationModules.of(ApiApplication.class);

        modules.verify();

        assertThat(modules.getModuleByName("audit")).isPresent();
        assertThat(modules.getModuleByName("identity")).isPresent();
        assertThat(modules.getModuleByName("scheduling")).isPresent();
        assertThat(modules.stream()).hasSize(6);
    }

    @Test
    void nothingThatIsDeployedCanSignSomeoneInYet() {
        // Choosing a sign-in provider will replace this test. Until then, a stand-in must stay in the test sources.
        noClasses().should().implement(SessionVerifier.class)
                .check(new ClassFileImporter(List.of(new ImportOption.DoNotIncludeTests())).importPackages("uk.co.telemedicine"));
    }

    @Test
    void archUnitRuleRejectsAForbiddenModuleDependency() {
        var deliberatelyInvalidClasses =
                new ClassFileImporter().importPackages("boundaryfixture");

        assertThatThrownBy(() -> SCHEDULING_MUST_NOT_ACCESS_IDENTITY_INTERNALS.check(deliberatelyInvalidClasses))
                .isInstanceOf(AssertionError.class)
                .hasMessageContaining("Architecture Violation");
    }

    @Test
    void productionPackagesRespectTheSameBoundaryRule() {
        var applicationClasses =
                new ClassFileImporter().importPackages("uk.co.telemedicine.api");

        SCHEDULING_MUST_NOT_ACCESS_IDENTITY_INTERNALS.check(applicationClasses);
    }
}
