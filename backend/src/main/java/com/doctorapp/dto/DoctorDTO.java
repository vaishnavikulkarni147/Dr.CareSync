package com.doctorapp.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class DoctorDTO {
    private Long id;
    private Long userId;
    private String name;
    private String email;
    private String specialization;
    private Integer experience;
    private Double fees;
    private Boolean isAvailableToday;
}
