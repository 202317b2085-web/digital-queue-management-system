package com.bits.digital.queue.management.dto;

import lombok.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RebalancingStatusDto {
    
    private String currentMode; // AUTO or MANUAL
    private int autoInterval; // in seconds
    private long tokensMoved;
    private double systemEfficiency; // as percentage
    private boolean isAutoEnabled;
    
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss'Z'", timezone = "UTC")
    private Instant lastRebalance;
    
    private long totalRebalancingOperations;
}
