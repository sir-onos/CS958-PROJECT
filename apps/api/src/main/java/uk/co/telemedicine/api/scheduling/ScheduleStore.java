package uk.co.telemedicine.api.scheduling;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;
import uk.co.telemedicine.api.patients.PatientInClinic;
import uk.co.telemedicine.api.web.ProblemException;

/** The Scheduling module's SQL. Every query names the clinic, and row-level security checks it again. */
@Repository
class ScheduleStore {
    private static final String APPOINTMENTS = """
            select a.id, a.version, a.slot_id, s.starts_at, s.clinician_id, c.person_id as clinician_person_id,
                   c.membership_id, c.role_title, a.status, a.kind, a.channel, a.booked_online, a.booked_at,
                   a.patient_record_id, a.patient_person_id
            from scheduling.appointment a
            join scheduling.slot s on s.tenant_id = a.tenant_id and s.id = a.slot_id
            join scheduling.clinician c on c.tenant_id = s.tenant_id and c.id = s.clinician_id
            where a.tenant_id = :clinic
            """;
    private static final String SLOTS = """
            select s.id, s.clinician_id, s.starts_at,
                   exists (select 1 from scheduling.appointment a
                           where a.tenant_id = s.tenant_id and a.slot_id = s.id and a.status <> 'cancelled') as taken,
                   c.online_booking and coalesce(cs.online_booking, false) as online
            from scheduling.slot s
            join scheduling.clinician c on c.tenant_id = s.tenant_id and c.id = s.clinician_id
            left join scheduling.clinic_settings cs on cs.tenant_id = s.tenant_id
            where s.tenant_id = :clinic
            """;

    private final JdbcClient jdbc;

    ScheduleStore(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    // Clinic

    boolean takesOnlineBookings(UUID clinic) {
        return jdbc.sql("select online_booking from scheduling.clinic_settings where tenant_id = :clinic")
                .param("clinic", clinic).query(Boolean.class).optional().orElse(false);
    }

    int slotMinutes(UUID clinic) {
        return jdbc.sql("select slot_minutes from scheduling.clinic_settings where tenant_id = :clinic")
                .param("clinic", clinic).query(Integer.class).optional().orElse(20);
    }

    /** By name. The names belong to the Identity module, so the caller passes them in, by membership. */
    List<Clinician> clinicians(UUID clinic, Map<UUID, String> names) {
        return jdbc.sql("""
                select id, membership_id, role_title, online_booking from scheduling.clinician
                where tenant_id = :clinic
                """)
                .param("clinic", clinic)
                .query((row, n) -> new Clinician(row.getObject("id", UUID.class),
                        names.get(row.getObject("membership_id", UUID.class)),
                        row.getString("role_title"), row.getBoolean("online_booking")))
                .list().stream().sorted(Comparator.comparing(Clinician::name).thenComparing(Clinician::id)).toList();
    }

    // Slots

    Optional<Slot> slot(UUID clinic, UUID id) {
        return jdbc.sql(SLOTS + " and s.id = :id").param("clinic", clinic).param("id", id)
                .query(ScheduleStore::slot).optional();
    }

    List<Slot> slotsBetween(UUID clinic, Instant from, Instant to) {
        return jdbc.sql(SLOTS + " and s.starts_at >= :from and s.starts_at < :to order by s.starts_at, s.id")
                .param("clinic", clinic).param("from", utc(from)).param("to", utc(to))
                .query(ScheduleStore::slot).list();
    }

    /** The next days with times that patients can book online, including days that are now full. */
    List<LocalDate> nextOnlineDays(UUID clinic, ZoneId zone, Instant from, int limit) {
        return jdbc.sql("""
                select distinct (s.starts_at at time zone :zone)::date as day
                from scheduling.slot s
                join scheduling.clinician c on c.tenant_id = s.tenant_id and c.id = s.clinician_id
                where s.tenant_id = :clinic and c.online_booking and s.starts_at >= :from
                order by day limit :limit
                """)
                .param("clinic", clinic).param("zone", zone.getId()).param("from", utc(from)).param("limit", limit)
                .query((row, n) -> row.getObject("day", LocalDate.class)).list();
    }

    // Appointments

    Optional<Appointment> appointment(UUID clinic, UUID id) {
        return jdbc.sql(APPOINTMENTS + " and a.id = :id").param("clinic", clinic).param("id", id)
                .query(ScheduleStore::appointment).optional();
    }

    /** Makes other changes to this appointment wait until the current transaction ends. */
    Optional<Appointment> lockAppointment(UUID clinic, UUID id) {
        // Lock first and read afterwards, so that the read sees what the last change saved.
        jdbc.sql("select 1 from scheduling.appointment where tenant_id = :clinic and id = :id for update")
                .param("clinic", clinic).param("id", id).query().listOfRows();
        return appointment(clinic, id);
    }

    List<Appointment> appointmentsBetween(UUID clinic, Instant from, Instant to) {
        return jdbc.sql(APPOINTMENTS + """
                 and a.status <> 'cancelled' and s.starts_at >= :from and s.starts_at < :to order by s.starts_at, a.id
                """)
                .param("clinic", clinic).param("from", utc(from)).param("to", utc(to))
                .query(ScheduleStore::appointment).list();
    }

    List<Appointment> upcomingFor(UUID clinic, UUID patientPersonId, Instant from) {
        return jdbc.sql(APPOINTMENTS + """
                 and a.patient_person_id = :person and a.status in ('booked', 'arrived', 'in_consultation')
                 and s.starts_at >= :from
                """)
                .param("clinic", clinic).param("person", patientPersonId).param("from", utc(from))
                .query(ScheduleStore::appointment).list();
    }

    /** When each clinician last saw this patient here. */
    Map<UUID, Instant> lastSeen(UUID clinic, UUID patientRecordId) {
        return jdbc.sql("""
                select s.clinician_id, max(s.starts_at) as last_seen
                from scheduling.appointment a
                join scheduling.slot s on s.tenant_id = a.tenant_id and s.id = a.slot_id
                where a.tenant_id = :clinic and a.patient_record_id = :record and a.status = 'seen'
                group by s.clinician_id
                """)
                .param("clinic", clinic).param("record", patientRecordId)
                .query((row, n) -> Map.entry(row.getObject("clinician_id", UUID.class), instant(row, "last_seen")))
                .list().stream().collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue));
    }

    UUID book(PatientInClinic patient, BookingRequest request, Instant now) {
        try {
            return jdbc.sql("""
                    insert into scheduling.appointment (tenant_id, slot_id, patient_record_id, patient_link_id,
                        patient_person_id, kind, channel, booked_online, booked_at)
                    values (:clinic, :slot, :record, :link, :person, :kind, :channel, true, :now) returning id
                    """)
                    .param("clinic", patient.clinic().id()).param("slot", request.slotId())
                    .param("record", patient.recordId()).param("link", patient.linkId()).param("person", patient.personId())
                    .param("kind", request.kind().code()).param("channel", request.channel().code()).param("now", utc(now))
                    .query(UUID.class).single();
        } catch (DuplicateKeyException taken) {
            throw slotTakenOr(taken);
        }
    }

    void move(UUID clinic, UUID id, UUID slotId) {
        try {
            jdbc.sql("""
                    update scheduling.appointment set slot_id = :slot, version = version + 1
                    where tenant_id = :clinic and id = :id
                    """)
                    .param("clinic", clinic).param("id", id).param("slot", slotId).update();
        } catch (DuplicateKeyException taken) {
            throw slotTakenOr(taken);
        }
    }

    void setStatus(UUID clinic, UUID id, AppointmentStatus status) {
        jdbc.sql("""
                update scheduling.appointment set status = :status, version = version + 1
                where tenant_id = :clinic and id = :id
                """)
                .param("clinic", clinic).param("id", id).param("status", status.code()).update();
    }

    // The patient's own description. Clinical.

    void saveReason(UUID clinic, UUID appointmentId, String reason) {
        jdbc.sql("""
                insert into scheduling.appointment_clinical_reason (tenant_id, appointment_id, reason)
                values (:clinic, :id, :reason)
                """)
                .param("clinic", clinic).param("id", appointmentId).param("reason", reason).update();
    }

    Optional<String> reason(UUID clinic, UUID appointmentId) {
        return jdbc.sql("""
                select reason from scheduling.appointment_clinical_reason
                where tenant_id = :clinic and appointment_id = :id
                """)
                .param("clinic", clinic).param("id", appointmentId).query(String.class).optional();
    }

    // Booking attempts

    record Attempt(UUID appointmentId, UUID slotId, String kind, String channel) {
    }

    /** Makes a second request with the same key wait here until the first one has finished. */
    Optional<Attempt> lockAttempt(UUID clinic, UUID personId, UUID key) {
        jdbc.sql("select pg_advisory_xact_lock(hashtextextended(:key, 0))")
                .param("key", personId + ":" + key).query().listOfRows();
        return jdbc.sql("""
                select appointment_id, slot_id, kind, channel from scheduling.booking_attempt
                where tenant_id = :clinic and person_id = :person and idempotency_key = :key
                """)
                .param("clinic", clinic).param("person", personId).param("key", key)
                .query((row, n) -> new Attempt(row.getObject("appointment_id", UUID.class),
                        row.getObject("slot_id", UUID.class), row.getString("kind"), row.getString("channel")))
                .optional();
    }

    void saveAttempt(UUID clinic, UUID personId, UUID key, BookingRequest request, UUID appointmentId) {
        jdbc.sql("""
                insert into scheduling.booking_attempt
                    (tenant_id, person_id, idempotency_key, slot_id, kind, channel, appointment_id)
                values (:clinic, :person, :key, :slot, :kind, :channel, :id)
                """)
                .param("clinic", clinic).param("person", personId).param("key", key).param("slot", request.slotId())
                .param("kind", request.kind().code()).param("channel", request.channel().code())
                .param("id", appointmentId).update();
    }

    // A patient's own appointments, with no clinic chosen. Row-level security shows only this person's.

    List<UUID> clinicsWithOpenAppointments(UUID patientPersonId) {
        return jdbc.sql("""
                select distinct tenant_id from scheduling.appointment
                where patient_person_id = :person and status in ('booked', 'arrived', 'in_consultation')
                """)
                .param("person", patientPersonId).query(UUID.class).list();
    }

    Optional<UUID> clinicOfOwnAppointment(UUID patientPersonId, UUID appointmentId) {
        return jdbc.sql("select tenant_id from scheduling.appointment where id = :id and patient_person_id = :person")
                .param("id", appointmentId).param("person", patientPersonId).query(UUID.class).optional();
    }

    /** Two requests can both see a time as free. The database lets only one of them have it. */
    private static RuntimeException slotTakenOr(DuplicateKeyException failure) {
        return String.valueOf(failure.getMessage()).contains("appointment_one_per_slot") ? ProblemException.slotTaken() : failure;
    }

    private static Slot slot(ResultSet row, int n) throws SQLException {
        return new Slot(row.getObject("id", UUID.class), row.getObject("clinician_id", UUID.class),
                instant(row, "starts_at"), row.getBoolean("taken"), row.getBoolean("online"));
    }

    private static Appointment appointment(ResultSet row, int n) throws SQLException {
        return new Appointment(row.getObject("id", UUID.class), row.getInt("version"), row.getObject("slot_id", UUID.class),
                instant(row, "starts_at"), row.getObject("clinician_id", UUID.class),
                row.getObject("clinician_person_id", UUID.class), row.getObject("membership_id", UUID.class),
                row.getString("role_title"), AppointmentStatus.of(row.getString("status")),
                AppointmentKind.of(row.getString("kind")), Channel.of(row.getString("channel")),
                row.getBoolean("booked_online"), instant(row, "booked_at"),
                row.getObject("patient_record_id", UUID.class), row.getObject("patient_person_id", UUID.class));
    }

    private static Instant instant(ResultSet row, String column) throws SQLException {
        return row.getObject(column, OffsetDateTime.class).toInstant();
    }

    private static OffsetDateTime utc(Instant instant) {
        return instant.atOffset(ZoneOffset.UTC);
    }
}
