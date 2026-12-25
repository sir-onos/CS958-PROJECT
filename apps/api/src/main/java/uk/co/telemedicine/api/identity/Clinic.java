package uk.co.telemedicine.api.identity;

import java.time.ZoneId;
import java.util.UUID;

/** What anyone may know about a clinic. */
public record Clinic(UUID id, String name, String phone, ZoneId timeZone, boolean active) {
}
