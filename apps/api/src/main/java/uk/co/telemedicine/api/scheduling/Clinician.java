package uk.co.telemedicine.api.scheduling;

import java.util.UUID;

record Clinician(UUID id, String name, String role, boolean online) {
}
