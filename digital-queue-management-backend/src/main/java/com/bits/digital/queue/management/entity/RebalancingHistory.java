package com.bits.digital.queue.management.entity;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.Instant;

@Entity
@Table(name = "REBALANCING_HISTORY")
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class RebalancingHistory {
  
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(name = "TOKEN_ID")
  private Long tokenId;

  @Column(name = "TOKEN_NUMBER")
  private String tokenNumber;

  @Column(name = "FROM_COUNTER")
  private Integer fromCounter;

  @Column(name = "TO_COUNTER")
  private Integer toCounter;

  // Display labels can be computed as "Counter " + fromCounter at API layer if needed
  // Keeping only numeric IDs for consistency

  @Column(name = "REBALANCED_AT")
  @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss'Z'", timezone = "UTC")
  private Instant rebalancedAt;

  @Column(name = "BRANCH_ID")
  private Long branchId;

  @Column(name = "REASON")
  private String reason; // e.g., "LOAD_BALANCING", "QUEUE_OPTIMIZATION"

  @PrePersist
  protected void onCreate() {
    if (rebalancedAt == null) {
      rebalancedAt = Instant.now();
    }
  }
}
