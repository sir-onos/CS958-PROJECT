package uk.co.telemedicine.api.scheduling;

import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import uk.co.telemedicine.api.identity.PatientSession;
import uk.co.telemedicine.api.scheduling.PatientBooking.Availability;
import uk.co.telemedicine.api.scheduling.PatientBooking.PatientAppointment;
import uk.co.telemedicine.api.scheduling.PatientBooking.PatientClinic;

@RestController
@RequestMapping("/api/v1/patient")
class PatientBookingController {
    private final PatientBooking booking;

    PatientBookingController(PatientBooking booking) {
        this.booking = booking;
    }

    @GetMapping("/clinics")
    List<PatientClinic> clinics(PatientSession session) {
        return booking.clinics(session);
    }

    @GetMapping("/clinics/{clinicId}/availability")
    Availability availability(PatientSession session, @PathVariable UUID clinicId) {
        return booking.availability(session, clinicId);
    }

    @GetMapping("/appointments")
    List<PatientAppointment> appointments(PatientSession session) {
        return booking.appointments(session);
    }

    @PostMapping("/appointments")
    @ResponseStatus(HttpStatus.CREATED)
    PatientAppointment book(PatientSession session, @RequestHeader("Idempotency-Key") UUID key,
            @Valid @RequestBody BookingRequest request) {
        return booking.book(session, key, request);
    }

    @PostMapping("/appointments/{appointmentId}/move")
    PatientAppointment move(PatientSession session, @PathVariable UUID appointmentId,
            @Valid @RequestBody MoveRequest request) {
        return booking.move(session, appointmentId, request);
    }
}
