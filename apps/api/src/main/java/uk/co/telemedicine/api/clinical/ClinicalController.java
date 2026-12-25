package uk.co.telemedicine.api.clinical;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import uk.co.telemedicine.api.clinical.ClinicalRecords.ClinicalView;
import uk.co.telemedicine.api.identity.ClinicSession;

@RestController
@RequestMapping("/api/v1/appointments/{appointmentId}")
class ClinicalController {
    private final ClinicalRecords records;

    ClinicalController(ClinicalRecords records) {
        this.records = records;
    }

    record NoteRequest(@NotNull @Size(max = 20_000) String text, @NotNull @Min(1) Integer expectedVersion) {
        /** Leaves out the text, so that it cannot reach a log by accident. */
        @Override
        public String toString() {
            return "NoteRequest[expectedVersion=" + expectedVersion + "]";
        }
    }

    record SignNoteRequest(@NotNull @Size(max = 20_000) @Pattern(regexp = "(?s).*\\S.*") String text,
            @NotNull @Min(1) Integer expectedVersion) {
        /** Leaves out the text, so that it cannot reach a log by accident. */
        @Override
        public String toString() {
            return "SignNoteRequest[expectedVersion=" + expectedVersion + "]";
        }
    }

    @GetMapping("/clinical")
    ClinicalView open(ClinicSession session, @PathVariable UUID appointmentId) {
        return records.open(session, appointmentId);
    }

    @PostMapping("/consultation/start")
    ClinicalView start(ClinicSession session, @PathVariable UUID appointmentId) {
        return records.start(session, appointmentId);
    }

    @PutMapping("/consultation/note")
    ClinicalView saveDraft(ClinicSession session, @PathVariable UUID appointmentId, @Valid @RequestBody NoteRequest request) {
        return records.saveDraft(session, appointmentId, request.text(), request.expectedVersion());
    }

    @PostMapping("/consultation/sign")
    ClinicalView sign(ClinicSession session, @PathVariable UUID appointmentId, @Valid @RequestBody SignNoteRequest request) {
        return records.sign(session, appointmentId, request.text(), request.expectedVersion());
    }
}
