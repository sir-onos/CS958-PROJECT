package uk.co.telemedicine.api.clinical;

import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import uk.co.telemedicine.api.identity.SignedInSession;
import uk.co.telemedicine.api.web.ProblemException;

/** Video is not built in this API yet. Saying so lets the web app tell people, instead of "not found". */
@RestController
@RequestMapping("/api/v1/appointments/{appointmentId}/call")
class CallController {
    @GetMapping
    void get(SignedInSession session, @PathVariable UUID appointmentId) {
        throw ProblemException.unavailable("Video calls are not available yet");
    }

    @PostMapping({"/open", "/join", "/switch", "/end"})
    void change(SignedInSession session, @PathVariable UUID appointmentId) {
        throw ProblemException.unavailable("Video calls are not available yet");
    }
}
