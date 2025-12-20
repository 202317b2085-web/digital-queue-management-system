package com.bits.digital.queue.management.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserProfileDto {
    private Long id;
    private String username;
    private String fullname;
    private String email;
    private String role;
    private Long branchId;
    // Branch details for UI
    private String branchName;
    private String branchAddress;
    // branchCapacity intentionally removed — do not expose capacity in user profile
    private Integer assignedCounter; // Counter number for employees
    private String createdAt;
    private String lastLogin;
}
