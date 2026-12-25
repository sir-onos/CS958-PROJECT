package uk.co.telemedicine.api.scheduling;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

record MoveRequest(@NotNull UUID slotId, @NotNull @Min(1) Integer expectedVersion) {
}
