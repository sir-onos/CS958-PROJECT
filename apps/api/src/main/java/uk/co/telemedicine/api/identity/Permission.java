package uk.co.telemedicine.api.identity;

/**
 * The actions that code can check for. Clinics bundle them into positions, so code never checks a job
 * title. A test keeps this list the same as the identity.permission table.
 */
public enum Permission {
    PATIENT_READ("patient.read"),
    PATIENT_REGISTER("patient.register"),
    APPOINTMENT_READ("appointment.read"),
    APPOINTMENT_BOOK("appointment.book"),
    SCHEDULE_MANAGE("schedule.manage"),
    CLINICAL_RECORD_READ("clinical_record.read", true),
    CLINICAL_RECORD_WRITE("clinical_record.write", true),
    STAFF_READ("staff.read"),
    STAFF_MANAGE("staff.manage"),
    CLINICIAN_APPROVE("clinician.approve"),
    ORGANISATION_MANAGE("organisation.manage");

    private final String code;
    private final boolean approvedClinicianOnly;

    Permission(String code) {
        this(code, false);
    }

    Permission(String code, boolean approvedClinicianOnly) {
        this.code = code;
        this.approvedClinicianOnly = approvedClinicianOnly;
    }

    public String code() {
        return code;
    }

    boolean approvedClinicianOnly() {
        return approvedClinicianOnly;
    }
}
