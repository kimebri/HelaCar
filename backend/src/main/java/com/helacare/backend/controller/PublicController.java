package com.helacare.backend.controller;

import com.helacare.backend.model.Department;
import com.helacare.backend.model.Hospital;
import com.helacare.backend.repository.DepartmentRepository;
import com.helacare.backend.repository.HospitalRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/public")
public class PublicController {

    private final HospitalRepository hospitals;
    private final DepartmentRepository departments;

    public PublicController(HospitalRepository hospitals, DepartmentRepository departments) {
        this.hospitals = hospitals;
        this.departments = departments;
    }

    @GetMapping("/hospitals")
    public List<Hospital> hospitals() {
        return hospitals.findByActiveTrueOrderByNameEnAsc();
    }

    @GetMapping("/hospitals/{id}/departments")
    public List<Department> departments(@PathVariable Long id) {
        return departments.findByHospitalIdOrderByNameEnAsc(id);
    }
}
