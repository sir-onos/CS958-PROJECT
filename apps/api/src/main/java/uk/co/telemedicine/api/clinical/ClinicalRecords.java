package uk.co.telemedicine.api.clinical;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.function.Function;
import org.springframework.stereotype.Service;
import uk.co.telemedicine.api.audit.AuditLog;
import uk.co.telemedicine.api.identity.ClinicAccess;
import uk.co.telemedicine.api.identity.ClinicDirectory;
import uk.co.telemedicine.api.identity.ClinicSession;
import uk.co.telemedicine.api.identity.GrantedAccess;
import uk.co.telemedicine.api.identity.Permission;
import uk.co.telemedicine.api.patients.PatientRecords;
import uk.co.telemedicine.api.scheduling.Appointments;
import uk.co.telemedicine.api.scheduling.Appointments.InCare;
import uk.co.telemedicine.api.scheduling.ScheduledAppointment;
import uk.co.telemedicine.api.web.ProblemException;

/**
 * What a clinician reads and writes during an appointment.
 *
 * <p>Every method gets an {@link InCare} before it touches a record. That is the check that the patient
 * is in this clinician's care. Every view and change is logged, without the clinical content.
 */
@Service
class ClinicalRecords {
    private final ClinicAccess clinicAccess;
    private final Appointments appointments;
    private final ClinicalStore store;
    private final PatientRecords patientRecords;
    private final ClinicDirectory directory;
    private final AuditLog auditLog;
    private final Clock clock;

    ClinicalRecords(ClinicAccess clinicAccess, Appointments appointments, ClinicalStore store, PatientRecords patientRecords,
            ClinicDirectory directory, AuditLog auditLog, Clock clock) {
        this.clinicAccess = clinicAccess;
        this.appointments = appointments;
        this.store = store;
        this.patientRecords = patientRecords;
        this.directory = directory;
        this.auditLog = auditLog;
        this.clock = clock;
    }

    /** @param otherClinicRecordsShown false until sharing between clinics is built. The clinician must be told. */
    record ClinicalView(ScheduledAppointment appointment, String clinicNumber, String privateNote, List<Allergy> allergies,
            List<Visit> earlierVisits, boolean otherClinicRecordsShown, ConsultationNote note) {
    }

    record Allergy(String substance, String reaction, LocalDate recordedOn) {
    }

    record Visit(LocalDate on, String clinicianName, String summary) {
    }

    record ConsultationNote(String text, int version, Instant signedAt, String signedBy) {
    }

    ClinicalView open(ClinicSession session, UUID appointmentId) {
        return clinicAccess.perform(session, Permission.CLINICAL_RECORD_READ, access -> {
            clinicAccess.alsoRequire(access, Permission.PATIENT_READ);
            return logAndView(access, "clinical_record.viewed", appointments.inCare(access, appointmentId));
        });
    }

    ClinicalView start(ClinicSession session, UUID appointmentId) {
        return write(session, access -> {
            var before = appointments.lockInCare(access, appointmentId);
            if (store.note(session.clinicId(), appointmentId).filter(n -> n.signedAt() == null).isPresent()) {
                // Already started, for example by a repeated click.
                return logAndView(access, "clinical_record.viewed", before);
            }
            var started = appointments.start(access, appointmentId);
            store.startNote(session.clinicId(), appointmentId, started.patientRecordId(), session.personId());
            return logAndView(access, "consultation.started", started);
        });
    }

    ClinicalView saveDraft(ClinicSession session, UUID appointmentId, String text, int expectedVersion) {
        return write(session, access -> {
            var inCare = appointments.lockInCare(access, appointmentId);
            requireOpenNote(session, appointmentId, expectedVersion);
            requireSaved(store.saveDraft(session.clinicId(), appointmentId, expectedVersion, text));
            return logAndView(access, "consultation.note_saved", inCare);
        });
    }

    ClinicalView sign(ClinicSession session, UUID appointmentId, String text, int expectedVersion) {
        return write(session, access -> {
            appointments.lockInCare(access, appointmentId);
            requireOpenNote(session, appointmentId, expectedVersion);
            requireSaved(store.sign(session.clinicId(), appointmentId, expectedVersion, text, clock.instant(),
                    directory.currentStaffName(session)));
            return logAndView(access, "consultation.note_signed", appointments.finish(access, appointmentId));
        });
    }

    /** Each reply to a write shows the record, so it needs the right to read as well. */
    private ClinicalView write(ClinicSession session, Function<GrantedAccess, ClinicalView> work) {
        return clinicAccess.perform(session, Permission.CLINICAL_RECORD_WRITE, access -> {
            clinicAccess.alsoRequire(access, Permission.CLINICAL_RECORD_READ);
            clinicAccess.alsoRequire(access, Permission.PATIENT_READ);
            return work.apply(access);
        });
    }

    private void requireOpenNote(ClinicSession session, UUID appointmentId, int expectedVersion) {
        var note = store.note(session.clinicId(), appointmentId)
                .orElseThrow(() -> ProblemException.wrongState("The consultation has not started"));
        if (note.signedAt() != null) {
            throw ProblemException.wrongState("The note is already signed");
        }
        requireSaved(note.version() == expectedVersion);
    }

    private static void requireSaved(boolean saved) {
        if (!saved) {
            throw ProblemException.changedElsewhere();
        }
    }

    private ClinicalView logAndView(GrantedAccess access, String action, InCare inCare) {
        var clinic = directory.clinic(access.session().clinicId());
        var appointmentId = inCare.appointment().id();
        var record = inCare.patientRecordId();
        auditLog.recordSuccess(action, "appointment", appointmentId, access.allowedByPositions());
        return new ClinicalView(inCare.appointment(), patientRecords.clinicNumber(clinic.id(), record), inCare.reason(),
                store.allergies(clinic.id(), record),
                store.otherVisits(clinic.id(), record, appointmentId, clinic.timeZone()), false,
                store.note(clinic.id(), appointmentId).orElse(null));
    }
}
