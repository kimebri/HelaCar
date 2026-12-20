package com.helacare.backend.controller;

import com.helacare.backend.model.Role;
import com.helacare.backend.model.User;
import com.helacare.backend.repository.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminManageController {

    public record HospitalReq(@NotBlank @Size(max = 200) String nameEn,
                              @NotBlank @Size(max = 200) String nameAm,
                              @NotBlank @Size(max = 100) String city,
                              @Size(max = 255) String address,
                              @Size(max = 30) String phone) {}

    public record DepartmentReq(@NotNull Long hospitalId,
                                @NotBlank @Size(max = 150) String nameEn,
                                @NotBlank @Size(max = 150) String nameAm) {}

    public record ReceptionistReq(@NotBlank @Size(max = 150) String fullName,
                                  @NotBlank @Email String email,
                                  @NotBlank @Size(min = 8, max = 100) String password,
                                  @Size(max = 30) String phone,
                                  @NotNull Long hospitalId) {}

    private final JdbcTemplate jdbc;
    private final UserRepository users;
    private final PasswordEncoder encoder;

    public AdminManageController(JdbcTemplate jdbc, UserRepository users, PasswordEncoder encoder) {
        this.jdbc = jdbc;
        this.users = users;
        this.encoder = encoder;
    }

    @PostMapping("/hospitals")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> addHospital(@Valid @RequestBody HospitalReq r) {
        Long id = jdbc.queryForObject(
            "INSERT INTO hospitals (name_en, name_am, city, address, phone) VALUES (?,?,?,?,?) RETURNING id",
            Long.class, r.nameEn().trim(), r.nameAm().trim(), r.city().trim(), r.address(), r.phone());
        return Map.of("id", id);
    }

    @PostMapping("/departments")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> addDepartment(@Valid @RequestBody DepartmentReq r) {
        Integer ok = jdbc.queryForObject("SELECT count(*) FROM hospitals WHERE id = ?", Integer.class, r.hospitalId());
        if (ok == null || ok == 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Hospital not found");
        }
        try {
            Long id = jdbc.queryForObject(
                "INSERT INTO departments (hospital_id, name_en, name_am) VALUES (?,?,?) RETURNING id",
                Long.class, r.hospitalId(), r.nameEn().trim(), r.nameAm().trim());
            return Map.of("id", id);
        } catch (org.springframework.dao.DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Department already exists");
        }
    }

    @PostMapping("/receptionists")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public Map<String, Object> addReceptionist(@Valid @RequestBody ReceptionistReq r) {
        String email = r.email().trim().toLowerCase();
        if (users.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        }
        Integer ok = jdbc.queryForObject("SELECT count(*) FROM hospitals WHERE id = ?", Integer.class, r.hospitalId());
        if (ok == null || ok == 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Hospital not found");
        }
        User u = new User();
        u.setFullName(r.fullName().trim());
        u.setEmail(email);
        u.setPhone(r.phone());
        u.setPasswordHash(encoder.encode(r.password()));
        u.setRole(Role.RECEPTIONIST);
        u = users.save(u);
        jdbc.update("INSERT INTO staff (user_id, hospital_id) VALUES (?,?)", u.getId(), r.hospitalId());
        return Map.of("userId", u.getId(), "email", email);
    }

    @GetMapping("/departments")
    public List<Map<String, Object>> departments() {
        return jdbc.queryForList(
            "SELECT id, hospital_id AS \"hospitalId\", name_en AS \"nameEn\", name_am AS \"nameAm\" "
            + "FROM departments ORDER BY hospital_id, name_en");
    }
}
