package com.helacare.backend.model;

import jakarta.persistence.*;

@Entity
@Table(name = "hospitals")
public class Hospital {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "name_en", nullable = false) private String nameEn;
    @Column(name = "name_am", nullable = false) private String nameAm;
    @Column(nullable = false) private String city;
    private String address;
    private String phone;
    @Column(nullable = false) private boolean active = true;

    public Long getId() { return id; }
    public String getNameEn() { return nameEn; }
    public void setNameEn(String v) { this.nameEn = v; }
    public String getNameAm() { return nameAm; }
    public void setNameAm(String v) { this.nameAm = v; }
    public String getCity() { return city; }
    public void setCity(String v) { this.city = v; }
    public String getAddress() { return address; }
    public void setAddress(String v) { this.address = v; }
    public String getPhone() { return phone; }
    public void setPhone(String v) { this.phone = v; }
    public boolean isActive() { return active; }
    public void setActive(boolean v) { this.active = v; }
}
