package com.bits.digital.queue.management.dto;

import lombok.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RebalancingHistoryDto {
    
    private Long id;
    private String tokenNumber;
    private Integer fromCounter;
    private Integer toCounter;
    // Display labels can be computed as "Counter " + fromCounter at API layer if needed
    
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss'Z'", timezone = "UTC")
    private Instant rebalancedAt;
    
    private String reason;
}
