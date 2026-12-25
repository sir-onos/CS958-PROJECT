package uk.co.telemedicine.api.patients;

import java.util.UUID;
import uk.co.telemedicine.api.identity.Clinic;

/** Proof that the signed-in patient belongs to this clinic, and which record there is theirs. */
public record PatientInClinic(UUID personId, Clinic clinic, UUID linkId, UUID recordId) {
}
