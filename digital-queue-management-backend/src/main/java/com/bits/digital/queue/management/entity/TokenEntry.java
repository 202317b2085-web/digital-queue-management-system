package com.bits.digital.queue.management.entity;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.Instant;

@Entity
@Table(name="TOKENS")
@Data
@JsonInclude(JsonInclude.Include.NON_NULL)
public class TokenEntry {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

    @Column(name="TOKEN_NUMBER")
    private String tokenNumber;
    @Column(name="SERVICE_CODE")
    private String serviceCode;  // e.g., "DEPOSIT", "WITHDRAWAL", "SAVINGS", "BALANCE"
    @Column(name="BRANCH_ID")
    private Long branchId;
    @jakarta.persistence.Transient
    private String branchName;
    @Column(name="ASSIGNED_COUNTER")
    private Integer assignedCounter; // counter index (1..N)
    @Column(name="USER_ID")
    private Long userId;
    @Column(name="STATUS")
    private String status; // WAITING, ACTIVE, HOLD, COMPLETED, CANCELLED
    @Column(name="CREATED_AT")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss'Z'", timezone = "UTC")
    private Instant createdAt = Instant.now();
    @Column(name="UPDATED_AT")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss'Z'", timezone = "UTC")
    private Instant updatedAt = Instant.now();
    @Column(name="COUNTER")
    private Integer counter; // numeric counter ID (1, 2, 3)
    @Column(name="NO_SHOW_TIMEOUT_AT")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss'Z'", timezone = "UTC")
    private Instant noShowTimeoutAt; // when the no-show timeout will expire
    @Column(name="HOLD_REASON")
    private String holdReason; // why the token is on hold (e.g., "NO_SHOW_TIMEOUT")
    @Column(name="QUEUE_POSITION")
    private Integer queuePosition; // 1-based position in the waiting queue for the assigned counter

}