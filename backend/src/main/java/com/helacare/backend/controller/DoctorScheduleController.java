package com.helacare.backend.controller;

import com.helacare.backend.dto.DoctorDtos.ScheduleRequest;
import jakarta.validation.Valid;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.sql.Time;
import java.time.LocalTime;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/doctor/schedules")
@PreAuthorize("hasRole('DOCTOR')")
public class DoctorScheduleController {

    private final JdbcTemplate jdbc;

    public DoctorScheduleController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    private long doctorId(Authentication auth) {
        try {
            return jdbc.queryForObject(
                    "SELECT d.id FROM doctors d JOIN users u ON u.id = d.user_id WHERE u.email = ?",
                    Long.class, auth.getName());
        } catch (EmptyResultDataAccessException e) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor profile not found");
        }
    }

    @GetMapping
    public List<Map<String, Object>> list(Authentication auth) {
        return jdbc.queryForList(
                "SELECT id, day_of_week AS \"dayOfWeek\", "
                + "to_char(start_time, 'HH24:MI') AS \"startTime\", "
                + "to_char(end_time, 'HH24:MI') AS \"endTime\", "
                + "slot_minutes AS \"slotMinutes\" "
                + "FROM doctor_schedules WHERE doctor_id = ? ORDER BY day_of_week, start_time",
                doctorId(auth));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> add(Authentication auth, @Valid @RequestBody ScheduleRequest r) {
        LocalTime start;
        LocalTime end;
        try {
            start = LocalTime.parse(r.startTime());
            end = LocalTime.parse(r.endTime());
        } catch (DateTimeParseException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Time must look like 08:00");
        }
        if (!end.isAfter(start)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "End must be after start");
        }
        long did = doctorId(auth);
        Integer overlap = jdbc.queryForObject(
                "SELECT count(*) FROM doctor_schedules WHERE doctor_id = ? AND day_of_week = ? "
                + "AND start_time < ? AND end_time > ?",
                Integer.class, did, r.dayOfWeek(), Time.valueOf(end), Time.valueOf(start));
        if (overlap != null && overlap > 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This overlaps an existing schedule");
        }
        jdbc.update("INSERT INTO doctor_schedules (doctor_id, day_of_week, start_time, end_time, slot_minutes) "
                + "VALUES (?,?,?,?,?)", did, r.dayOfWeek(), Time.valueOf(start), Time.valueOf(end), r.slotMinutes());
        return Map.of("message", "Schedule added");
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(Authentication auth, @PathVariable Long id) {
        int n = jdbc.update("DELETE FROM doctor_schedules WHERE id = ? AND doctor_id = ?", id, doctorId(auth));
        if (n == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Schedule not found");
        }
    }
}
