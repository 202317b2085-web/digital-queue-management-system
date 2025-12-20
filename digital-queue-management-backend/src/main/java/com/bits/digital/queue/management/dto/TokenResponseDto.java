package com.bits.digital.queue.management.dto;

import lombok.Data;

@Data
public class TokenResponseDto {
    private Long id;
    private String tokenNumber;
    private String status;
    private String counter;
    private String serviceType;
    private String serviceCode;  // Add serviceCode for frontend fallback
    private Long userId;
    private String branchName;
    private Integer queuePosition;
    private Integer queueLength;
    private Integer estimatedWaitTime;
    private String updatedAt;
    private Integer assignedCounter;  // Add assignedCounter for frontend fallback
}
