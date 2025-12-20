package com.bits.digital.queue.management.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class QueueStatusDto {
    private String tokenNumber;
    private Integer counter; // numeric counter ID (1, 2, 3)
    private String status;
    private Integer queueLength;
}
