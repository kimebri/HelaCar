package com.helacare.backend.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public class DoctorDtos {

    public record CreateDoctorRequest(
            @NotBlank @Size(max = 150) String fullName,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 8, max = 100) String password,
            @Size(max = 30) String phone,
            @NotNull Long hospitalId,
            @NotNull Long departmentId,
            @Size(max = 150) String specialtyEn,
            @Size(max = 150) String specialtyAm,
            String bioEn,
            String bioAm,
            @NotNull @PositiveOrZero BigDecimal feeEtb) {}

    public record ScheduleRequest(
            @NotNull @Min(1) @Max(7) Integer dayOfWeek,
            @NotBlank String startTime,
            @NotBlank String endTime,
            @NotNull @Min(5) @Max(180) Integer slotMinutes) {}
}
