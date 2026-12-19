package com.helacare.backend.model;

import jakarta.persistence.*;

@Entity
@Table(name = "departments")
public class Department {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "hospital_id", nullable = false) private Long hospitalId;
    @Column(name = "name_en", nullable = false) private String nameEn;
    @Column(name = "name_am", nullable = false) private String nameAm;

    public Long getId() { return id; }
    public Long getHospitalId() { return hospitalId; }
    public void setHospitalId(Long v) { this.hospitalId = v; }
    public String getNameEn() { return nameEn; }
    public void setNameEn(String v) { this.nameEn = v; }
    public String getNameAm() { return nameAm; }
    public void setNameAm(String v) { this.nameAm = v; }
}
