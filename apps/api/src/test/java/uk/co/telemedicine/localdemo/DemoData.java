package uk.co.telemedicine.localdemo;

import java.nio.charset.StandardCharsets;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import javax.sql.DataSource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DataSourceTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import uk.co.telemedicine.api.identity.ClinicSession;
import uk.co.telemedicine.api.identity.PatientSession;
import uk.co.telemedicine.api.identity.SignedInSession;

/**
 * Two made-up clinics and their people, the same as in apps/web/mock-api/seed.ts. Phone numbers come
 * from Ofcom's range for drama.
 *
 * <p>Each day has its own set, so what you book is still there after a restart on the same day. IDs are
 * worked out from the day, so nothing about the demo has to be stored in the real tables.
 */
public class DemoData {
    static final ZoneId LONDON = ZoneId.of("Europe/London");
    private static final int OPEN_DAYS = 10;
    private static final List<String> TIMES =
            List.of("09:00", "09:20", "09:40", "10:00", "10:20", "10:40", "11:00", "11:20", "11:40");

    private record Booked(String time, String clinician, String name, String born, String kind, String channel, String status) {
    }

    private static final List<Booked> TODAY = List.of(
            new Booked("09:00", "shah", "Daniel Price", "1958-05-03", "routine", "in_person", "seen"),
            new Booked("09:20", "shah", "Mei Lin Chen", "1979-10-21", "follow_up", "phone", "seen"),
            new Booked("10:00", "shah", "Samuel Osei", "1988-06-09", "new_problem", "in_person", "seen"),
            new Booked("10:40", "shah", "Ruth Kelly", "1965-01-30", "routine", "in_person", "booked"),
            new Booked("11:20", "shah", "Joseph Grant", "1971-07-17", "follow_up", "video", "booked"),
            new Booked("09:20", "adeyemi", "Grace Bello", "1996-02-02", "new_problem", "phone", "seen"),
            new Booked("09:40", "adeyemi", "Liam Murphy", "1983-08-25", "routine", "in_person", "seen"),
            new Booked("10:20", "adeyemi", "Hannah Cole", "1990-11-11", "follow_up", "in_person", "arrived"),
            new Booked("10:40", "adeyemi", "Farid Aziz", "1969-04-06", "new_problem", "video", "booked"),
            new Booked("11:20", "adeyemi", "Olu Martins", "1954-09-19", "routine", "in_person", "booked"),
            new Booked("09:00", "ward", "Kofi Mensah", "1976-12-28", "routine", "in_person", "seen"),
            new Booked("09:40", "ward", "Isla Reid", "2001-05-14", "routine", "in_person", "seen"),
            new Booked("10:00", "ward", "Peter Nowak", "1962-03-08", "follow_up", "in_person", "in_consultation"),
            new Booked("10:40", "ward", "Sana Iqbal", "1987-06-23", "routine", "in_person", "booked"),
            new Booked("11:00", "ward", "George Hill", "1949-10-05", "follow_up", "phone", "booked"));

    private final JdbcTemplate db;
    private final TransactionTemplate transaction;
    private final LocalDate today;
    private int set;

    DemoData(DataSource migrationOwner, LocalDate today) {
        this.db = new JdbcTemplate(migrationOwner);
        this.transaction = new TransactionTemplate(new DataSourceTransactionManager(migrationOwner));
        this.today = today;
        while (exists(set + 1)) {
            set++;
        }
        if (!exists(set)) {
            create();
        }
    }

    public synchronized void startAgain() {
        do {
            set++;
        } while (exists(set));
        create();
    }

    /** Who each token stands for. The tokens match apps/web/src/demo/personas.ts. */
    public synchronized Map<String, SignedInSession> sessions() {
        return Map.of(
                "demo-amara", new PatientSession(id("person amara")),
                "demo-ben", new PatientSession(id("person ben")),
                "demo-joanna", new ClinicSession(id("person joanna"), id("harbour")),
                "demo-priya", new ClinicSession(id("person shah"), id("harbour")));
    }

    /** The ID of something in the current set, for tests. */
    public synchronized UUID id(String name) {
        return idIn(set, name);
    }

    private UUID idIn(int anySet, String name) {
        return UUID.nameUUIDFromBytes("demo %s %d %s".formatted(today, anySet, name).getBytes(StandardCharsets.UTF_8));
    }

    private boolean exists(int anySet) {
        return !db.queryForList("select 1 from identity.organisation where id = ?", idIn(anySet, "harbour")).isEmpty();
    }

    private void create() {
        transaction.executeWithoutResult(status -> {
            for (var person : List.of("admin", "joanna", "shah", "adeyemi", "ward", "reid", "amara", "ben")) {
                db.update("insert into identity.person (id) values (?)", id("person " + person));
            }
            harbour();
            riverside();
        });
    }

    private void harbour() {
        clinic("harbour", "Harbour Street Clinic", "020 7946 0182", true);
        var reception = position("harbour", "Receptionist", "front_desk");
        var gp = position("harbour", "GP", "clinical_read", "clinical_write");
        var nurse = position("harbour", "Practice nurse", "clinical_read", "clinical_write");
        staff("harbour", "joanna", "Joanna Reeve", reception);
        clinician("harbour", "shah", "Dr Priya Shah", gp, "GP", "GMC", true);
        clinician("harbour", "adeyemi", "Dr Tom Adeyemi", gp, "GP", "GMC", true);
        clinician("harbour", "ward", "Ellie Ward", nurse, "Practice nurse", "NMC", false);

        var amara = patient("harbour", "amara", "Amara Okafor", "1992-03-12", "020 7946 0105", "HS-20417");
        patient("harbour", "ben", "Ben Carter", "1985-07-02", "020 7946 0106", "HS-20418");
        db.update("""
                insert into clinical.allergy (tenant_id, patient_record_id, substance, reaction, recorded_on)
                values (?, ?, 'Penicillin', 'Rash', ?)
                """, id("harbour"), amara, today.minusDays(1242));
        earlierVisit("shah", amara, today.minusDays(35), "Migraine. Started a preventive tablet. Review in five weeks.");
        earlierVisit("adeyemi", amara, today.minusDays(1242), "Rash after penicillin. Allergy recorded.");

        var later = new ArrayList<UUID>();
        for (var day : openDays()) {
            for (var clinician : List.of("shah", "adeyemi", "ward")) {
                for (var time : TIMES) {
                    var slot = slot("harbour", clinician, day, time);
                    if (!day.equals(today)) {
                        later.add(slot);
                    }
                }
            }
        }
        for (int n = 0; n < TODAY.size(); n++) {
            var booked = TODAY.get(n);
            var record = record("harbour", "patient " + n, booked.name(), booked.born(), "020 7946 0" + (120 + n), "HS-" + (20100 + n));
            appointment("harbour", slotId(booked.clinician(), today, booked.time()), record, null, booked.kind(),
                    booked.channel(), booked.status());
            // Later days reuse the same people, so that no day is empty.
            appointment("harbour", later.get(n * 9 + n % 5), record, null, "follow_up", booked.channel(), "booked");
        }
    }

    /** Amara's other clinic. Harbour Street staff must never see her appointment here. */
    private void riverside() {
        clinic("riverside", "Riverside Physio", "020 7946 0190", false);
        var physio = position("riverside", "Physiotherapist", "clinical_read", "clinical_write");
        clinician("riverside", "reid", "Marcus Reid", physio, "Physiotherapist", "HCPC", false);
        var amara = patient("riverside", "amara", "Amara Okafor", "1992-03-12", "020 7946 0105", "RP-0031");
        appointment("riverside", slot("riverside", "reid", today.plusDays(12), "14:30"), amara, "amara",
                "follow_up", "in_person", "booked");
    }

    private void clinic(String clinic, String name, String phone, boolean onlineBooking) {
        db.update("insert into identity.organisation (id, name, phone) values (?, ?, ?)", id(clinic), name, phone);
        actAs(clinic, "admin");
        db.update("insert into scheduling.clinic_settings (tenant_id, online_booking) values (?, ?)", id(clinic), onlineBooking);
    }

    private void actAs(String clinic, String person) {
        db.queryForList("select set_config('app.current_tenant_id', ?, true), set_config('app.current_person_id', ?, true)",
                id(clinic).toString(), id("person " + person).toString());
    }

    private UUID position(String clinic, String title, String... permissionSets) {
        var position = id(clinic + " position " + title);
        db.update("insert into identity.position (id, tenant_id, title) values (?, ?, ?)", position, id(clinic), title);
        for (var permissionSet : permissionSets) {
            db.update("insert into identity.position_permission_set values (?, ?, ?)", id(clinic), position, permissionSet);
        }
        return position;
    }

    private UUID staff(String clinic, String person, String name, UUID position) {
        var membership = id(clinic + " membership " + person);
        db.update("insert into identity.membership (id, tenant_id, person_id, display_name) values (?, ?, ?, ?)",
                membership, id(clinic), id("person " + person), name);
        db.update("""
                insert into identity.position_assignment (tenant_id, membership_id, person_id, position_id, approved_by)
                values (?, ?, ?, ?, ?)
                """, id(clinic), membership, id("person " + person), position, id("person admin"));
        return membership;
    }

    private void clinician(String clinic, String person, String name, UUID position, String role, String regulator, boolean online) {
        var membership = staff(clinic, person, name, position);
        db.update("""
                insert into identity.professional_registration (tenant_id, membership_id, person_id, regulator, registration_number)
                values (?, ?, ?, ?, 'MADE-UP')
                """, id(clinic), membership, id("person " + person), regulator);
        db.update("""
                update identity.professional_registration set status = 'approved', approved_by = ?, last_checked_at = now()
                where membership_id = ?
                """, id("person admin"), membership);
        db.update("""
                insert into scheduling.clinician (id, tenant_id, membership_id, person_id, role_title, online_booking)
                values (?, ?, ?, ?, ?, ?)
                """, id("clinician " + person), id(clinic), membership, id("person " + person), role, online);
    }

    private UUID record(String clinic, String key, String name, String born, String phone, String number) {
        var record = id(clinic + " record " + key);
        db.update("""
                insert into patients.patient_record (id, tenant_id, full_name, date_of_birth, phone, clinic_number)
                values (?, ?, ?, ?, ?, ?)
                """, record, id(clinic), name, LocalDate.parse(born), phone, number);
        return record;
    }

    private UUID patient(String clinic, String person, String name, String born, String phone, String number) {
        var record = record(clinic, person, name, born, phone, number);
        db.update("insert into patients.patient_link (id, tenant_id, patient_record_id, person_id) values (?, ?, ?, ?)",
                id(clinic + " link " + person), id(clinic), record, id("person " + person));
        return record;
    }

    private UUID slotId(String clinician, LocalDate day, String time) {
        return id("slot %s %s %s".formatted(clinician, day, time));
    }

    private UUID slot(String clinic, String clinician, LocalDate day, String time) {
        var slot = slotId(clinician, day, time);
        db.update("insert into scheduling.slot (id, tenant_id, clinician_id, starts_at) values (?, ?, ?, ?)",
                slot, id(clinic), id("clinician " + clinician), at(day, time));
        return slot;
    }

    private UUID appointment(String clinic, UUID slot, UUID record, String person, String kind, String channel, String status) {
        return db.queryForObject("""
                insert into scheduling.appointment (tenant_id, slot_id, patient_record_id, patient_link_id, patient_person_id,
                    kind, channel, status, booked_online, booked_at)
                values (?, ?, ?, ?, ?, ?, ?, ?, false, ?) returning id
                """, UUID.class, id(clinic), slot, record,
                person == null ? null : id(clinic + " link " + person), person == null ? null : id("person " + person),
                kind, channel, status, at(today.minusDays(7), "09:00"));
    }

    private void earlierVisit(String clinician, UUID record, LocalDate day, String note) {
        var appointment = appointment("harbour", slot("harbour", clinician, day, "10:00"), record, "amara",
                "new_problem", "in_person", "seen");
        // Only its author can write a note, so act as them.
        actAs("harbour", clinician);
        db.update("""
                insert into clinical.consultation_note (tenant_id, appointment_id, patient_record_id, author_person_id)
                values (?, ?, ?, ?)
                """, id("harbour"), appointment, record, id("person " + clinician));
        db.update("""
                update clinical.consultation_note set note = ?, version = 2, signed_at = ?,
                    signed_by_name = (select display_name from identity.membership where id = ?)
                where appointment_id = ?
                """, note, at(day, "10:15"), id("harbour membership " + clinician), appointment);
        actAs("harbour", "admin");
    }

    /** Today, then the next weekdays. Today counts even at a weekend, so the demo always has a day to show. */
    private List<LocalDate> openDays() {
        var days = new ArrayList<>(List.of(today));
        for (var day = today.plusDays(1); days.size() < OPEN_DAYS; day = day.plusDays(1)) {
            if (day.getDayOfWeek() != DayOfWeek.SATURDAY && day.getDayOfWeek() != DayOfWeek.SUNDAY) {
                days.add(day);
            }
        }
        return days;
    }

    private static OffsetDateTime at(LocalDate day, String time) {
        return day.atTime(LocalTime.parse(time)).atZone(LONDON).toOffsetDateTime();
    }
}
