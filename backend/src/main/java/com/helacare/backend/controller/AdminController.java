package com.helacare.backend.controller;

import com.helacare.backend.dto.DoctorDtos.CreateDoctorRequest;
import com.helacare.backend.model.Role;
import com.helacare.backend.model.User;
import com.helacare.backend.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JdbcTemplate jdbc;

    public AdminController(UserRepository users, PasswordEncoder encoder, JdbcTemplate jdbc) {
        this.users = users;
        this.encoder = encoder;
        this.jdbc = jdbc;
    }

    @PostMapping("/doctors")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public Map<String, Object> createDoctor(@Valid @RequestBody CreateDoctorRequest r) {
        String email = r.email().trim().toLowerCase();
        if (users.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        }
        Integer ok = jdbc.queryForObject(
                "SELECT count(*) FROM departments WHERE id = ? AND hospital_id = ?",
                Integer.class, r.departmentId(), r.hospitalId());
        if (ok == null || ok == 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Department does not belong to this hospital");
        }
        User u = new User();
        u.setFullName(r.fullName().trim());
        u.setEmail(email);
        u.setPhone(r.phone());
        u.setPasswordHash(encoder.encode(r.password()));
        u.setRole(Role.DOCTOR);
        u = users.save(u);

        jdbc.update("INSERT INTO doctors (user_id, hospital_id, department_id, specialty_en, "
                + "specialty_am, bio_en, bio_am, fee_etb) VALUES (?,?,?,?,?,?,?,?)",
                u.getId(), r.hospitalId(), r.departmentId(), r.specialtyEn(), r.specialtyAm(),
                r.bioEn(), r.bioAm(), r.feeEtb());
        Long doctorId = jdbc.queryForObject("SELECT id FROM doctors WHERE user_id = ?",
                Long.class, u.getId());
        return Map.of("doctorId", doctorId, "userId", u.getId(), "email", email);
    }
}
