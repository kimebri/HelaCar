package com.helacare.backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/public/doctors")
public class PublicDoctorController {

    private static final ZoneId ADDIS = ZoneId.of("Africa/Addis_Ababa");
    private static final DateTimeFormatter HHMM = DateTimeFormatter.ofPattern("HH:mm");

    private record Window(LocalTime start, LocalTime end, int minutes) {}

    private final JdbcTemplate jdbc;

    public PublicDoctorController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping
    public List<Map<String, Object>> list(@RequestParam(required = false) Long departmentId,
                                          @RequestParam(required = false) Long hospitalId) {
        StringBuilder sql = new StringBuilder(
                "SELECT d.id, u.full_name AS \"fullName\", d.hospital_id AS \"hospitalId\", "
                + "d.department_id AS \"departmentId\", d.specialty_en AS \"specialtyEn\", "
                + "d.specialty_am AS \"specialtyAm\", d.bio_en AS \"bioEn\", d.bio_am AS \"bioAm\", "
                + "d.fee_etb AS \"feeEtb\" FROM doctors d JOIN users u ON u.id = d.user_id "
                + "WHERE d.active = TRUE AND u.enabled = TRUE");
        List<Object> args = new ArrayList<>();
        if (departmentId != null) { sql.append(" AND d.department_id = ?"); args.add(departmentId); }
        if (hospitalId != null) { sql.append(" AND d.hospital_id = ?"); args.add(hospitalId); }
        sql.append(" ORDER BY u.full_name");
        return jdbc.queryForList(sql.toString(), args.toArray());
    }

    @GetMapping("/{id}/slots")
    public List<String> slots(@PathVariable Long id, @RequestParam String date) {
        LocalDate day;
        try {
            day = LocalDate.parse(date);
        } catch (DateTimeParseException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Date must look like 2026-12-21");
        }
        LocalDate today = LocalDate.now(ADDIS);
        if (day.isBefore(today)) {
            return List.of();
        }
        List<Window> windows = jdbc.query(
                "SELECT start_time, end_time, slot_minutes FROM doctor_schedules "
                + "WHERE doctor_id = ? AND day_of_week = ? ORDER BY start_time",
                (rs, i) -> new Window(rs.getTime(1).toLocalTime(), rs.getTime(2).toLocalTime(), rs.getInt(3)),
                id, day.getDayOfWeek().getValue());
        Set<LocalTime> booked = new HashSet<>(jdbc.query(
                "SELECT start_time FROM appointments WHERE doctor_id = ? "
                + "AND appointment_date = ? AND status <> 'CANCELLED'",
                (rs, i) -> rs.getTime(1).toLocalTime(), id, java.sql.Date.valueOf(day)));
        LocalTime now = LocalTime.now(ADDIS);

        List<String> result = new ArrayList<>();
        for (Window w : windows) {
            LocalTime t = w.start();
            while (!t.plusMinutes(w.minutes()).isAfter(w.end()) && !t.plusMinutes(w.minutes()).isBefore(t)) {
                boolean past = day.equals(today) && !t.isAfter(now);
                if (!past && !booked.contains(t)) {
                    result.add(t.format(HHMM));
                }
                t = t.plusMinutes(w.minutes());
            }
        }
        return result;
    }
}
