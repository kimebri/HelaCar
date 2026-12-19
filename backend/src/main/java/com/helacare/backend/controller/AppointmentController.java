package com.helacare.backend.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    private static final ZoneId ADDIS = ZoneId.of("Africa/Addis_Ababa");

    public record BookRequest(@NotNull Long doctorId, @NotBlank String date,
                              @NotBlank String time, @Size(max = 500) String reason) {}
    public record RescheduleRequest(@NotBlank String date, @NotBlank String time) {}
    public record StatusRequest(@NotBlank String status) {}

    private static final String SELECT_LIST =
        "SELECT a.id, to_char(a.appointment_date,'YYYY-MM-DD') AS \"date\", "
        + "to_char(a.start_time,'HH24:MI') AS \"time\", a.status, a.reason, "
        + "d.id AS \"doctorId\", du.full_name AS \"doctorName\", pu.full_name AS \"patientName\", "
        + "h.name_en AS \"hospitalEn\", h.name_am AS \"hospitalAm\", "
        + "dep.name_en AS \"departmentEn\", dep.name_am AS \"departmentAm\" "
        + "FROM appointments a JOIN patients p ON p.id = a.patient_id "
        + "JOIN users pu ON pu.id = p.user_id JOIN doctors d ON d.id = a.doctor_id "
        + "JOIN users du ON du.id = d.user_id JOIN hospitals h ON h.id = d.hospital_id "
        + "JOIN departments dep ON dep.id = d.department_id ";

    private final JdbcTemplate jdbc;

    public AppointmentController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    private String role(Authentication a) {
        return a.getAuthorities().iterator().next().getAuthority().substring(5);
    }

    private LocalDate parseDate(String s) {
        try { return LocalDate.parse(s); }
        catch (DateTimeParseException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Date must look like 2026-12-21");
        }
    }

    private LocalTime parseTime(String s) {
        try { return LocalTime.parse(s); }
        catch (DateTimeParseException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Time must look like 09:00");
        }
    }

    private void checkSlot(long doctorId, LocalDate day, LocalTime t) {
        LocalDate today = LocalDate.now(ADDIS);
        if (day.isBefore(today) || (day.equals(today) && !t.isAfter(LocalTime.now(ADDIS)))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This time is in the past");
        }
        List<Boolean> ok = jdbc.query(
            "SELECT start_time, end_time, slot_minutes FROM doctor_schedules "
            + "WHERE doctor_id = ? AND day_of_week = ?",
            (rs, i) -> {
                LocalTime s = rs.getTime(1).toLocalTime();
                LocalTime e = rs.getTime(2).toLocalTime();
                int m = rs.getInt(3);
                LocalTime endOfSlot = t.plusMinutes(m);
                return !t.isBefore(s) && !endOfSlot.isBefore(t) && !endOfSlot.isAfter(e)
                        && Duration.between(s, t).toMinutes() % m == 0;
            },
            doctorId, day.getDayOfWeek().getValue());
        if (!ok.contains(Boolean.TRUE)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "This time is not available for the doctor");
        }
    }

    private void notify(long userId, String message) {
        jdbc.update("INSERT INTO notifications (user_id, message_en, message_am) VALUES (?,?,?)",
                userId, message, message);
    }

    private Map<String, Object> load(long id) {
        List<Map<String, Object>> rows = jdbc.queryForList(
            "SELECT a.id, a.status, a.doctor_id, to_char(a.appointment_date,'YYYY-MM-DD') AS d, "
            + "to_char(a.start_time,'HH24:MI') AS t, pu.id AS patient_user_id, "
            + "pu.email AS patient_email, du.id AS doctor_user_id, du.email AS doctor_email, "
            + "doc.hospital_id FROM appointments a JOIN patients p ON p.id = a.patient_id "
            + "JOIN users pu ON pu.id = p.user_id JOIN doctors doc ON doc.id = a.doctor_id "
            + "JOIN users du ON du.id = doc.user_id WHERE a.id = ?", id);
        if (rows.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found");
        }
        return rows.get(0);
    }

    private void requireAccess(Authentication auth, Map<String, Object> a, boolean doctorAllowed) {
        String role = role(auth);
        String email = auth.getName();
        boolean ok = switch (role) {
            case "ADMIN" -> true;
            case "PATIENT" -> email.equals(a.get("patient_email"));
            case "DOCTOR" -> doctorAllowed && email.equals(a.get("doctor_email"));
            case "RECEPTIONIST" -> {
                List<Long> h = jdbc.queryForList(
                    "SELECT s.hospital_id FROM staff s JOIN users u ON u.id = s.user_id WHERE u.email = ?",
                    Long.class, email);
                yield !h.isEmpty() && h.get(0).longValue() == ((Number) a.get("hospital_id")).longValue();
            }
            default -> false;
        };
        if (!ok) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed");
        }
    }

    @PostMapping
    @PreAuthorize("hasRole('PATIENT')")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public Map<String, Object> book(Authentication auth, @Valid @RequestBody BookRequest r) {
        LocalDate day = parseDate(r.date());
        LocalTime t = parseTime(r.time());
        List<Long> doc = jdbc.queryForList(
            "SELECT user_id FROM doctors WHERE id = ? AND active = TRUE", Long.class, r.doctorId());
        if (doc.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor not found");
        }
        checkSlot(r.doctorId(), day, t);
        List<Map<String, Object>> pat = jdbc.queryForList(
            "SELECT p.id, u.id AS uid FROM patients p JOIN users u ON u.id = p.user_id WHERE u.email = ?",
            auth.getName());
        if (pat.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Patient profile not found");
        }
        long patientId = ((Number) pat.get(0).get("id")).longValue();
        long patientUserId = ((Number) pat.get(0).get("uid")).longValue();
        Long id;
        try {
            id = jdbc.queryForObject(
                "INSERT INTO appointments (patient_id, doctor_id, appointment_date, start_time, reason) "
                + "VALUES (?,?,?,?,?) RETURNING id", Long.class,
                patientId, r.doctorId(), java.sql.Date.valueOf(day), java.sql.Time.valueOf(t), r.reason());
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This time is already booked");
        }
        notify(patientUserId, "Your appointment on " + day + " at " + t + " was booked.");
        notify(doc.get(0), "New appointment on " + day + " at " + t + ".");
        return Map.of("id", id, "status", "PENDING");
    }

    @GetMapping("/mine")
    public List<Map<String, Object>> mine(Authentication auth) {
        String order = " ORDER BY a.appointment_date DESC, a.start_time DESC";
        return switch (role(auth)) {
            case "PATIENT" -> jdbc.queryForList(SELECT_LIST + "WHERE pu.email = ?" + order, auth.getName());
            case "DOCTOR" -> jdbc.queryForList(SELECT_LIST + "WHERE du.email = ?" + order, auth.getName());
            case "RECEPTIONIST" -> jdbc.queryForList(SELECT_LIST
                + "WHERE d.hospital_id = (SELECT s.hospital_id FROM staff s JOIN users su "
                + "ON su.id = s.user_id WHERE su.email = ?)" + order, auth.getName());
            default -> jdbc.queryForList(SELECT_LIST + order);
        };
    }

    @PatchMapping("/{id}/cancel")
    @Transactional
    public Map<String, Object> cancel(Authentication auth, @PathVariable Long id) {
        Map<String, Object> a = load(id);
        requireAccess(auth, a, true);
        String st = (String) a.get("status");
        if (!st.equals("PENDING") && !st.equals("CONFIRMED")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This appointment cannot be cancelled");
        }
        jdbc.update("UPDATE appointments SET status = 'CANCELLED', updated_at = now() WHERE id = ?", id);
        String msg = "Appointment on " + a.get("d") + " at " + a.get("t") + " was cancelled.";
        notify(((Number) a.get("patient_user_id")).longValue(), msg);
        notify(((Number) a.get("doctor_user_id")).longValue(), msg);
        return Map.of("id", id, "status", "CANCELLED");
    }

    @PatchMapping("/{id}/reschedule")
    @Transactional
    public Map<String, Object> reschedule(Authentication auth, @PathVariable Long id,
                                          @Valid @RequestBody RescheduleRequest r) {
        Map<String, Object> a = load(id);
        requireAccess(auth, a, false);
        String st = (String) a.get("status");
        if (!st.equals("PENDING") && !st.equals("CONFIRMED")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This appointment cannot be moved");
        }
        LocalDate day = parseDate(r.date());
        LocalTime t = parseTime(r.time());
        checkSlot(((Number) a.get("doctor_id")).longValue(), day, t);
        try {
            jdbc.update("UPDATE appointments SET appointment_date = ?, start_time = ?, "
                + "updated_at = now() WHERE id = ?", java.sql.Date.valueOf(day), java.sql.Time.valueOf(t), id);
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This time is already booked");
        }
        String msg = "Appointment moved to " + day + " at " + t + ".";
        notify(((Number) a.get("patient_user_id")).longValue(), msg);
        notify(((Number) a.get("doctor_user_id")).longValue(), msg);
        return Map.of("id", id, "date", day.toString(), "time", t.toString());
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('DOCTOR','RECEPTIONIST','ADMIN')")
    @Transactional
    public Map<String, Object> setStatus(Authentication auth, @PathVariable Long id,
                                         @Valid @RequestBody StatusRequest r) {
        if (!r.status().equals("CONFIRMED") && !r.status().equals("COMPLETED")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Status must be CONFIRMED or COMPLETED");
        }
        Map<String, Object> a = load(id);
        requireAccess(auth, a, true);
        if (a.get("status").equals("CANCELLED")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Appointment is cancelled");
        }
        jdbc.update("UPDATE appointments SET status = ?, updated_at = now() WHERE id = ?", r.status(), id);
        notify(((Number) a.get("patient_user_id")).longValue(),
                "Your appointment on " + a.get("d") + " at " + a.get("t") + " is now " + r.status() + ".");
        return Map.of("id", id, "status", r.status());
    }
}
