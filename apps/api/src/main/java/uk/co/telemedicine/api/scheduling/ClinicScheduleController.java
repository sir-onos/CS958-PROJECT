package uk.co.telemedicine.api.scheduling;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import uk.co.telemedicine.api.identity.ClinicSession;
import uk.co.telemedicine.api.scheduling.ClinicSchedule.Schedule;

@RestController
@RequestMapping("/api/v1")
class ClinicScheduleController {
    private final ClinicSchedule schedule;

    ClinicScheduleController(ClinicSchedule schedule) {
        this.schedule = schedule;
    }

    record VersionedRequest(@NotNull @Min(1) Integer expectedVersion) {
    }

    @GetMapping("/schedule")
    Schedule day(ClinicSession session, @RequestParam LocalDate date) {
        return schedule.day(session, date);
    }

    @GetMapping("/clinician/appointments")
    List<ScheduledAppointment> myDay(ClinicSession session, @RequestParam LocalDate date) {
        return schedule.myDay(session, date);
    }

    @PostMapping("/appointments/{appointmentId}/arrive")
    ScheduledAppointment arrive(ClinicSession session, @PathVariable UUID appointmentId,
            @Valid @RequestBody VersionedRequest request) {
        return schedule.arrive(session, appointmentId, request.expectedVersion());
    }

    @PostMapping("/appointments/{appointmentId}/move")
    ScheduledAppointment move(ClinicSession session, @PathVariable UUID appointmentId,
            @Valid @RequestBody MoveRequest request) {
        return schedule.move(session, appointmentId, request);
    }

    @PostMapping("/appointments/{appointmentId}/cancel")
    ScheduledAppointment cancel(ClinicSession session, @PathVariable UUID appointmentId,
            @Valid @RequestBody VersionedRequest request) {
        return schedule.cancel(session, appointmentId, request.expectedVersion());
    }
}
