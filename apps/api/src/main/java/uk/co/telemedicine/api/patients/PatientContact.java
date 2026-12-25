package uk.co.telemedicine.api.patients;

import java.time.LocalDate;

/** Who a patient is and how to reach them. Not clinical. Showing it needs {@code patient.read}. */
public record PatientContact(String name, LocalDate dateOfBirth, String phone) {
}
